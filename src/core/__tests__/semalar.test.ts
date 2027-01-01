import { describe, expect, it } from 'vitest';
import { aracFormSemasi, hatirlatmaFormSemasi, masrafFormSemasi, yakitFormSemasi } from '@/core/semalar';

describe('Zod doğrulama şemaları — 1. ve 2. aşama', () => {
  it('geçerli araç verisini (plakasız) kabul eder', () => {
    const sonuc = aracFormSemasi.safeParse({
      marka: 'Honda',
      model: 'Civic',
      yil: 2023,
      plaka: '',
      yakit_turu: 'benzin_lpg',
      guncel_km: 15000,
    });

    expect(sonuc.success).toBe(true);
    if (sonuc.success) {
      expect(sonuc.data.plaka).toBe('');
    }
  });

  it('küçük harfli geçerli Türk plakasını büyük harfe çevirip kabul eder', () => {
    const sonuc = aracFormSemasi.safeParse({
      marka: 'Fiat',
      model: 'Egea',
      yil: 2021,
      plaka: ' 34 abc 123 ',
      yakit_turu: 'dizel',
      guncel_km: 92000,
    });

    expect(sonuc.success).toBe(true);
    if (sonuc.success) {
      expect(sonuc.data.plaka).toBe('34 ABC 123');
    }
  });

  it('geçersiz araç verilerini reddeder', () => {
    const sonuc = aracFormSemasi.safeParse({
      marka: '',
      model: 'Test',
      yil: 1940,
      plaka: '99 ZZZ 123',
      yakit_turu: 'elektrikli',
      guncel_km: -50,
    });

    expect(sonuc.success).toBe(false);
  });

  it('yakıt ve masraf şemaları pozitif değerleri kabul eder, sıfır/negatif değerleri reddeder', () => {
    expect(
      yakitFormSemasi.safeParse({
        arac_id: 1,
        tarih: '2027-01-01',
        km: 50000,
        litre: 42.5,
        tutar: 1950,
        tam_depo: true,
      }).success,
    ).toBe(true);

    expect(
      yakitFormSemasi.safeParse({
        arac_id: 1,
        tarih: '2027-02-30',
        km: -1,
        litre: 0,
        tutar: -10,
        tam_depo: false,
      }).success,
    ).toBe(false);

    expect(
      masrafFormSemasi.safeParse({
        arac_id: 1,
        tarih: '2027-01-01',
        km: 50000,
        kategori: 'yag',
        tutar: 2400,
        not: '5W-30 yağ',
      }).success,
    ).toBe(true);
  });

  it('hatırlatma şeması hedef tarih veya hedef km alanından en az birini zorunlu tutar', () => {
    expect(
      hatirlatmaFormSemasi.safeParse({
        arac_id: 1,
        tur: 'sigorta',
        hedef_tarih: '',
        hedef_km: null,
        aciklama: '',
        tamamlandi: false,
      }).success,
    ).toBe(false);

    expect(
      hatirlatmaFormSemasi.safeParse({
        arac_id: 1,
        tur: 'yag_degisimi',
        hedef_tarih: '',
        hedef_km: 60000,
        aciklama: '',
        tamamlandi: false,
      }).success,
    ).toBe(true);
  });
});
