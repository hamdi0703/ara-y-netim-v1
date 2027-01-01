import { describe, expect, it } from 'vitest';
import { aracTamAdiOlustur, aracYasiHesapla, kmBicimlendir, plakaDuzenle, toplamBagliKayitSayisi, baytBicimlendir, iphoneKurulumRehberiGerekliMi, yedekHatirlatmaDurumuHesapla, ekspertizMikronYorumla, ekspertizOzetiHesapla, garajOzetIstatistikleriHesapla } from '@/calc/genelHesaplar';
import { kmBasiMaliyetBicimlendir, tarihBicimlendir, tlBicimlendir, tuketimBicimlendir } from '@/calc/bicimlendir';
import { aylikMasrafDagilimiHesapla, buAyinMasrafToplami, masrafKategoriDagilimiHesapla, yillikMasrafDagilimiHesapla } from '@/calc/raporHesaplari';
import type { Masraf, Hatirlatma, Arac, EkspertizKaydi, YakitKaydi } from '@/core/tipler';
import { dikkatGerektirenHatirlatmalariGetir, hatirlatmaDurumuHesapla } from '@/calc/hatirlatmaHesaplari';
import { hatirlatmaIcsMetniOlustur, kayitlarCsvMetniOlustur } from '@/calc/dosyaDisaAktar';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { aracGecmisiPdfOlustur } from '@/calc/pdfOlustur';

describe('aracHesaplari — saf hesap ve biçimlendirme fonksiyonları', () => {
  it('araç tam adını ve plakayı doğru biçimlendirir', () => {
    expect(aracTamAdiOlustur({ marka: ' Hyundai ', model: ' i20 ' })).toBe(
      'Hyundai i20',
    );
    expect(plakaDuzenle('06ab1234')).toBe('06 AB 1234');
    expect(plakaDuzenle('   ')).toBe('');
  });

  it('kilometreyi, araç yaşını ve bağlı kayıt toplamını doğru hesaplar', () => {
    expect(kmBicimlendir(125400)).toBe('125.400 km');
    expect(kmBicimlendir(-10)).toBe('0 km');
    expect(aracYasiHesapla(2020, 2027)).toBe(7);
    expect(aracYasiHesapla(2028, 2027)).toBe(0);
    expect(
      toplamBagliKayitSayisi({
        yakitSayisi: 3,
        masrafSayisi: 2,
        hatirlatmaSayisi: 1,
        belgeSayisi: 4,
      }),
    ).toBe(10);
  });
});

describe('ekspertizHesaplari ve depolamaHesaplari', () => {
  it('13 standart parça üzerinden 5 durumu, ortalama mikronu ve kondisyon puanını doğru hesaplar', () => {
    const bosOzet = ekspertizOzetiHesapla([]);
    expect(bosOzet.orijinalSayisi).toBe(13);
    expect(bosOzet.lokalBoyaliSayisi).toBe(0);
    expect(bosOzet.boyaliSayisi).toBe(0);
    expect(bosOzet.sokTakSayisi).toBe(0);
    expect(bosOzet.degisenSayisi).toBe(0);
    expect(bosOzet.kondisyonPuani).toBe(100);
    expect(bosOzet.ortalamaMikron).toBeNull();

    const ozet = ekspertizOzetiHesapla([
      { id: 1, arac_id: 1, parca: 'kaput', durum: 'boyali', mikron: 210 },
      { id: 2, arac_id: 1, parca: 'sol_on_kapi', durum: 'degisen', mikron: 110 },
      { id: 3, arac_id: 1, parca: 'bagaj', durum: 'lokal_boyali', mikron: 160 },
      { id: 4, arac_id: 1, parca: 'on_tampon', durum: 'sok_tak' },
      { id: 5, arac_id: 1, parca: 'tavan', durum: 'orijinal', mikron: 120 },
    ]);
    expect(ozet.orijinalSayisi).toBe(9);
    expect(ozet.lokalBoyaliSayisi).toBe(1);
    expect(ozet.boyaliSayisi).toBe(1);
    expect(ozet.sokTakSayisi).toBe(1);
    expect(ozet.degisenSayisi).toBe(1);
    expect(ozet.ortalamaMikron).toBe(150);
    expect(ozet.kondisyonPuani).toBeLessThan(90);

    expect(ekspertizMikronYorumla(115)?.seviye).toBe('success');
    expect(ekspertizMikronYorumla(200)?.seviye).toBe('warning');
    expect(ekspertizMikronYorumla(340)?.seviye).toBe('danger');
  });

  it('Garaj KPI özet istatistiklerini doğru hesaplar', () => {
    const kpi = garajOzetIstatistikleriHesapla(
      [
        {
          id: 1,
          marka: 'Toyota',
          model: 'Corolla',
          yil: 2021,
          plaka: '34 ABC 123',
          yakit_turu: 'hibrit',
          guncel_km: 50000,
        },
        {
          id: 2,
          marka: 'Renault',
          model: 'Clio',
          yil: 2022,
          plaka: '06 DEF 456',
          yakit_turu: 'benzin',
          guncel_km: 30000,
        },
      ],
      [
        {
          id: 1,
          arac_id: 1,
          tarih: '2027-01-05',
          km: 50000,
          litre: 40,
          tutar: 1800,
          tam_depo: true,
        },
      ],
      [
        {
          id: 1,
          arac_id: 2,
          tarih: '2027-01-08',
          km: 30000,
          kategori: 'bakim',
          tutar: 3200,
          not: '',
        },
      ],
      [],
      new Date(2027, 0, 15),
    );
    expect(kpi.toplamArac).toBe(2);
    expect(kpi.toplamKm).toBe(80000);
    expect(kpi.buAyToplamHarcama).toBe(5000);
    expect(kpi.dikkatHatirlatmaSayisi).toBe(0);
  });

  it('dosya boyutunu, 30 günlük yedek hatırlatma eşiğini ve iPhone Safari tespitini doğru çalıştırır', () => {
    expect(baytBicimlendir(512)).toBe('512 B');
    expect(baytBicimlendir(2048)).toBe('2,0 KB');
    expect(baytBicimlendir(10 * 1024 * 1024)).toBe('10,00 MB');

    expect(
      yedekHatirlatmaDurumuHesapla(null, 0, null, '2027-01-15').gosterilmeli,
    ).toBe(false);
    expect(
      yedekHatirlatmaDurumuHesapla(null, 1, null, '2027-01-15').sebep,
    ).toBe('hic_alinmadi');
    expect(
      yedekHatirlatmaDurumuHesapla('2027-01-01', 1, null, '2027-01-15')
        .gosterilmeli,
    ).toBe(false);
    expect(
      yedekHatirlatmaDurumuHesapla('2026-12-01', 1, null, '2027-01-15').sebep,
    ).toBe('suresi_gecti');
    expect(
      yedekHatirlatmaDurumuHesapla(null, 1, '2027-01-15', '2027-01-15')
        .gosterilmeli,
    ).toBe(false);

    expect(
      iphoneKurulumRehberiGerekliMi('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)', false),
    ).toBe(true);
    expect(
      iphoneKurulumRehberiGerekliMi('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)', true),
    ).toBe(false);
    expect(
      iphoneKurulumRehberiGerekliMi('Mozilla/5.0 (Windows NT 10.0)', false),
    ).toBe(false);
  });
});

describe('bicimlendir ve raporHesaplari', () => {
  it('para, tarih ve sayıları Türkçe biçimde formatlar', () => {
    expect(tlBicimlendir(1850.5)).toBe('1.850,50 TL');
    expect(tarihBicimlendir('2027-01-05')).toBe('05.01.2027');
    expect(tuketimBicimlendir(6.45)).toBe('6,45 L/100 km');
    expect(kmBasiMaliyetBicimlendir(2.85)).toBe('2,85 TL/km');
  });

  it('aylık/yıllık harcamaları ve yalnızca masraf kategori dağılımını doğru hesaplar', () => {
    const masraflar: Masraf[] = [
      {
        id: 1,
        arac_id: 1,
        tarih: '2026-03-10',
        km: 50000,
        kategori: 'bakim',
        tutar: 4000,
        not: '',
      },
      {
        id: 2,
        arac_id: 1,
        tarih: '2026-03-22',
        km: 50500,
        kategori: 'yag',
        tutar: 1000,
        not: '',
      },
      {
        id: 3,
        arac_id: 1,
        tarih: '2027-01-04',
        km: 62000,
        kategori: 'sigorta',
        tutar: 5000,
        not: '',
      },
    ];

    expect(buAyinMasrafToplami(masraflar, new Date(2027, 0, 15))).toBe(5000);

    const aylik2026 = aylikMasrafDagilimiHesapla(masraflar, 2026);
    expect(aylik2026).toHaveLength(12);
    expect(aylik2026[2]?.toplamTutar).toBe(5000); // Mart (indeks 2)

    const yillik = yillikMasrafDagilimiHesapla(masraflar);
    expect(yillik.map((y) => [y.yil, y.toplamTutar])).toEqual([
      [2026, 5000],
      [2027, 5000],
    ]);

    const kategoriler = masrafKategoriDagilimiHesapla(masraflar);
    expect(kategoriler).toHaveLength(3);
    expect(kategoriler[0]?.kategori).toBe('sigorta');
    expect(kategoriler[0]?.yuzde).toBeCloseTo(50, 2);
    expect(kategoriler[1]?.kategori).toBe('bakim');
    expect(kategoriler[1]?.yuzde).toBeCloseTo(40, 2);
    expect(kategoriler[2]?.kategori).toBe('yag');
    expect(kategoriler[2]?.yuzde).toBeCloseTo(10, 2);
  });
});

describe('hatirlatmaHesaplari ve icsOlustur', () => {
  const referansGun = '2027-01-15';

  it('tarihli hatırlatmada geçmişi kırmızı (gecikti), son 7 günü kırmızı (acil), 8-30 günü sarı (yaklaşıyor) olarak ayırır', () => {
    const baz: Hatirlatma = {
      id: 1,
      arac_id: 1,
      tur: 'sigorta',
      hedef_tarih: '2027-01-10',
      hedef_km: null,
      tamamlandi: false,
    };

    expect(hatirlatmaDurumuHesapla(baz, 50000, referansGun).kod).toBe('gecikti');

    expect(
      hatirlatmaDurumuHesapla(
        { ...baz, hedef_tarih: '2027-01-22' }, // 7 gün
        50000,
        referansGun,
      ).kod,
    ).toBe('acil');

    expect(
      hatirlatmaDurumuHesapla(
        { ...baz, hedef_tarih: '2027-01-23' }, // 8 gün
        50000,
        referansGun,
      ).kod,
    ).toBe('yaklasiyor');

    expect(
      hatirlatmaDurumuHesapla(
        { ...baz, hedef_tarih: '2027-02-14' }, // 30 gün
        50000,
        referansGun,
      ).kod,
    ).toBe('yaklasiyor');

    expect(
      hatirlatmaDurumuHesapla(
        { ...baz, hedef_tarih: '2027-03-01' }, // > 30 gün
        50000,
        referansGun,
      ).kod,
    ).toBe('planlandi');
  });

  it('km hatırlatmasında ≤ 1000 km kala sarı, aşıldığında kırmızı döndürür ve tamamlandı durumunu korur', () => {
    const kmHatirlatma: Hatirlatma = {
      id: 2,
      arac_id: 1,
      tur: 'yag_degisimi',
      hedef_tarih: '',
      hedef_km: 60000,
      tamamlandi: false,
    };

    expect(hatirlatmaDurumuHesapla(kmHatirlatma, 58500, referansGun).kod).toBe(
      'planlandi',
    );
    expect(hatirlatmaDurumuHesapla(kmHatirlatma, 59000, referansGun).kod).toBe(
      'yaklasiyor',
    );
    expect(hatirlatmaDurumuHesapla(kmHatirlatma, 60000, referansGun).kod).toBe(
      'gecikti',
    );
    expect(
      hatirlatmaDurumuHesapla(
        { ...kmHatirlatma, tamamlandi: true },
        61000,
        referansGun,
      ).kod,
    ).toBe('tamamlandi');
  });

  it('dikkat gerektiren hatırlatmaları gecikti -> acil -> yaklaşıyor sırasıyla filtreler', () => {
    const liste: Hatirlatma[] = [
      {
        id: 1,
        arac_id: 1,
        tur: 'muayene',
        hedef_tarih: '2027-02-01', // yaklaşıyor
        hedef_km: null,
        tamamlandi: false,
      },
      {
        id: 2,
        arac_id: 1,
        tur: 'kasko',
        hedef_tarih: '2027-01-12', // gecikti
        hedef_km: null,
        tamamlandi: false,
      },
      {
        id: 3,
        arac_id: 1,
        tur: 'sigorta',
        hedef_tarih: '2027-01-18', // acil (son 7 gün)
        hedef_km: null,
        tamamlandi: false,
      },
      {
        id: 4,
        arac_id: 1,
        tur: 'ozel',
        hedef_tarih: '2027-06-01', // planlandı (hariç)
        hedef_km: null,
        tamamlandi: false,
      },
    ];

    const sonuc = dikkatGerektirenHatirlatmalariGetir(
      liste,
      new Map([[1, 50000]]),
      referansGun,
    );
    expect(sonuc.map((s) => s.hatirlatma.id)).toEqual([2, 3, 1]);
  });

  it('tarihli hatırlatma için geçerli RFC 5545 .ics takvim metni üretir', () => {
    const ics = hatirlatmaIcsMetniOlustur(
      {
        id: 7,
        arac_id: 1,
        tur: 'muayene',
        hedef_tarih: '2027-05-20',
        hedef_km: null,
        tamamlandi: false,
        aciklama: 'TÜVTÜRK randevusu',
      },
      { marka: 'Renault', model: 'Clio', plaka: '34 ABC 123' },
      new Date('2027-01-01T10:00:00Z'),
    );

    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270520');
    expect(ics).toContain('DTEND;VALUE=DATE:20270521');
    expect(ics).toContain('SUMMARY:Renault Clio — Muayene: TÜVTÜRK randevusu');
    expect(ics).toContain('TRIGGER:-P7D');
    expect(ics).toContain('END:VCALENDAR');
  });
});

const require = createRequire(import.meta.url);

describe('CSV ve PDF dışa aktarma — Türkçe karakter doğrulaması', () => {
  const ornekArac: Arac = {
    id: 1,
    marka: 'Şkoda',
    model: 'Octavia Çekiş',
    yil: 2023,
    plaka: '34 İĞÜ 123',
    yakit_turu: 'dizel',
    guncel_km: 52500,
  };

  const ornekYakitlar: YakitKaydi[] = [
    {
      id: 1,
      arac_id: 1,
      tarih: '2026-12-01',
      km: 51500,
      litre: 45,
      tutar: 2000,
      tam_depo: true,
    },
    {
      id: 2,
      arac_id: 1,
      tarih: '2026-12-20',
      km: 52500,
      litre: 55,
      tutar: 2500.5,
      tam_depo: true,
    },
  ];

  const ornekMasraflar: Masraf[] = [
    {
      id: 1,
      arac_id: 1,
      tarih: '2026-12-10',
      km: 52000,
      kategori: 'yag',
      tutar: 3450.75,
      not: 'Ağır bakım, yağ değişimi ve silecek lastiği',
    },
  ];

  const ornekEkspertiz: EkspertizKaydi[] = [
    { id: 1, arac_id: 1, parca: 'sag_on_camurluk', durum: 'boyali' },
    { id: 2, arac_id: 1, parca: 'on_tampon', durum: 'degisen' },
  ];

  it('CSV çıktısı UTF-8 BOM ile başlar, Türkçe harfleri, gg.aa.yyyy tarihini ve Türkçe sayıları doğru üretir', () => {
    const csv = kayitlarCsvMetniOlustur(
      [ornekArac],
      ornekYakitlar,
      ornekMasraflar,
    );

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Kayıt Türü;Araç;Plaka;Tarih;Kilometre');
    expect(csv).toContain('Şkoda Octavia Çekiş');
    expect(csv).toContain('34 İĞÜ 123');
    expect(csv).toContain('10.12.2026');
    expect(csv).toContain('3.450,75');
    expect(csv).toContain('Ağır bakım, yağ değişimi ve silecek lastiği');
  });

  it('PDF çıktısı gömülü DejaVuSans fontuyla geçerli PDF oluşturur ve Türkçe harfleri destekler', async () => {
    const normalYol = require.resolve('dejavu-fonts-ttf/ttf/DejaVuSans.ttf');
    const kalinYol = require.resolve(
      'dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf',
    );
    const normalBase64 = fs.readFileSync(normalYol).toString('base64');
    const kalinBase64 = fs.readFileSync(kalinYol).toString('base64');

    const pdfBaytlari = await aracGecmisiPdfOlustur(
      {
        arac: ornekArac,
        yakitKayitlari: ornekYakitlar,
        masraflar: ornekMasraflar,
        ekspertiz: ornekEkspertiz,
        olusturmaTarihiIso: '2027-01-01',
      },
      { normalBase64, kalinBase64 },
    );

    expect(pdfBaytlari.byteLength).toBeGreaterThan(10_000);
    const baslik = new TextDecoder('ascii').decode(pdfBaytlari.subarray(0, 5));
    expect(baslik).toBe('%PDF-');

    const hamMetin = new TextDecoder('latin1').decode(pdfBaytlari);
    expect(hamMetin).toContain('DejaVuSans');
  });
});
