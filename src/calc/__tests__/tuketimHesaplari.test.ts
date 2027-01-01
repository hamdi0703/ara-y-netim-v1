import { describe, expect, it } from 'vitest';
import { yakitTuketimiHesapla } from '@/calc/tuketimHesaplari';
import type { YakitKaydi } from '@/core/tipler';

/**
 * Testler için hızlı yakıt kaydı nesnesi üretir.
 * Ne yapar: Kod tekrarını azaltarak okunaklı test verisi oluşturur.
 * Neye bağlı: YakitKaydi tipine.
 * Nasıl çalışır: Varsayılan alanları verilen override değerleriyle birleştirir.
 */
function yakit(
  id: number,
  tarih: string,
  km: number,
  litre: number,
  tutar: number,
  tam_depo: boolean,
): YakitKaydi {
  return { id, arac_id: 1, tarih, km, litre, tutar, tam_depo };
}

describe('yakitTuketimiHesapla — tüketim ve km başı yakıt maliyeti', () => {
  it('kayıt yoksa veya tek kayıt varsa sonuç göstermez ve nedenini yazar', () => {
    const bos = yakitTuketimiHesapla([]);
    expect(bos.gecerli).toBe(false);
    expect(bos.hataNedeni).toBe('yetersiz_veri');
    expect(bos.genelOrtalamaTuketim).toBeNull();
    expect(bos.nedenMesaji).toBeTruthy();

    const tek = yakitTuketimiHesapla([
      yakit(1, '2026-01-01', 10000, 45, 2000, true),
    ]);
    expect(tek.gecerli).toBe(false);
    expect(tek.hataNedeni).toBe('yetersiz_veri');
    expect(tek.nedenMesaji).toBeTruthy();
  });

  it('yalnızca tek tam dolum ve yarım dolumlar varsa yetersiz veri döndürür', () => {
    const sonuc = yakitTuketimiHesapla([
      yakit(1, '2026-01-01', 10000, 50, 2250, true),
      yakit(2, '2026-01-08', 10300, 20, 900, false),
    ]);
    expect(sonuc.gecerli).toBe(false);
    expect(sonuc.hataNedeni).toBe('yetersiz_veri');
    expect(sonuc.nedenMesaji).toContain('1 tam depo');
  });

  it('iki tam dolumda ilk dolumun litresi ve tutarını saymadan doğru tüketim ve maliyeti hesaplar', () => {
    const sonuc = yakitTuketimiHesapla([
      yakit(1, '2026-01-01', 10000, 55, 2400, true), // Referans — sayılmaz
      yakit(2, '2026-01-15', 10500, 35, 1750, true), // 500 km, 35 L, 1750 TL
    ]);

    expect(sonuc.gecerli).toBe(true);
    expect(sonuc.araliklar).toHaveLength(1);
    expect(sonuc.genelOrtalamaTuketim).toBeCloseTo(7.0, 4); // 35 / 500 * 100
    expect(sonuc.genelKmBasiMaliyet).toBeCloseTo(3.5, 4); // 1750 / 500
    expect(sonuc.sonAralik?.tuketim100Km).toBeCloseTo(7.0, 4);
    expect(sonuc.sonAralik?.kmBasiMaliyet).toBeCloseTo(3.5, 4);
  });

  it('aradaki yarım dolumların litre ve tutarını bir sonraki tam doluma ekler', () => {
    const sonuc = yakitTuketimiHesapla([
      yakit(1, '2026-01-01', 10000, 50, 2000, true), // Referans — sayılmaz
      yakit(2, '2026-01-05', 10300, 15, 750, false), // Yarım 1
      yakit(3, '2026-01-10', 10600, 20, 1000, false), // Yarım 2
      yakit(4, '2026-01-15', 11000, 25, 1250, true), // 1000 km, 60 L, 3000 TL
    ]);

    expect(sonuc.gecerli).toBe(true);
    expect(sonuc.araliklar).toHaveLength(1);
    expect(sonuc.araliklar[0]?.yarimDolumSayisi).toBe(2);
    expect(sonuc.araliklar[0]?.toplamLitre).toBeCloseTo(60, 4);
    expect(sonuc.araliklar[0]?.toplamTutar).toBeCloseTo(3000, 4);
    expect(sonuc.genelOrtalamaTuketim).toBeCloseTo(6.0, 4);
    expect(sonuc.genelKmBasiMaliyet).toBeCloseTo(3.0, 4);
  });

  it('birden fazla aralıkta hem genel ağırlıklı ortalamayı hem son aralığı ayrı hesaplar', () => {
    const sonuc = yakitTuketimiHesapla([
      yakit(1, '2026-01-01', 10000, 40, 1800, true),
      yakit(2, '2026-01-10', 10500, 40, 2000, true), // Aralık 1: 500 km, 40 L (8 L/100km), 4 TL/km
      yakit(3, '2026-01-25', 11500, 60, 3000, true), // Aralık 2: 1000 km, 60 L (6 L/100km), 3 TL/km
    ]);

    expect(sonuc.gecerli).toBe(true);
    expect(sonuc.araliklar).toHaveLength(2);
    // Toplam: 1500 km, 100 L -> 6.6667 L/100km; 5000 TL -> 3.3333 TL/km
    expect(sonuc.genelOrtalamaTuketim).toBeCloseTo((100 / 1500) * 100, 4);
    expect(sonuc.genelKmBasiMaliyet).toBeCloseTo(5000 / 1500, 4);
    // Son aralık: 6 L/100km, 3 TL/km
    expect(sonuc.sonAralik?.tuketim100Km).toBeCloseTo(6.0, 4);
    expect(sonuc.sonAralik?.kmBasiMaliyet).toBeCloseTo(3.0, 4);
  });

  it('sıfır gidilen km durumunda sonuç üretmez ve nedenini yazar', () => {
    const sonuc = yakitTuketimiHesapla([
      yakit(1, '2026-01-01', 10000, 40, 1800, true),
      yakit(2, '2026-01-10', 10000, 30, 1400, true),
    ]);

    expect(sonuc.gecerli).toBe(false);
    expect(sonuc.hataNedeni).toBe('sifir_km');
    expect(sonuc.genelOrtalamaTuketim).toBeNull();
    expect(sonuc.nedenMesaji).toContain('0 km');
  });

  it('geriye giden km durumunda (tam veya yarım dolumda) sonuç üretmez ve nedenini yazar', () => {
    const geriyeTam = yakitTuketimiHesapla([
      yakit(1, '2026-01-01', 10500, 40, 1800, true),
      yakit(2, '2026-01-10', 10200, 35, 1600, true),
    ]);
    expect(geriyeTam.gecerli).toBe(false);
    expect(geriyeTam.hataNedeni).toBe('geriye_giden_km');
    expect(geriyeTam.nedenMesaji).toContain('geriye gittiği');

    const geriyeYarim = yakitTuketimiHesapla([
      yakit(1, '2026-01-01', 10500, 40, 1800, true),
      yakit(2, '2026-01-05', 10400, 15, 700, false),
      yakit(3, '2026-01-10', 11000, 35, 1600, true),
    ]);
    expect(geriyeYarim.gecerli).toBe(false);
    expect(geriyeYarim.hataNedeni).toBe('geriye_giden_km');
  });
});
