import { beforeEach, describe, expect, it } from 'vitest';
import { aracinBelgeleriniGetir, belgeDosyasiniDogrula, belgeKaydet, belgeSil, aracinEkspertiziniGetir, ekspertizParcaDurumuKaydet } from '@/data/aracEkRepo';
import { aracinHatirlatmalariniGetir, aracinMasraflariniGetir, aracinYakitKayitlariniGetir, belgeEkle, hatirlatmaEkle, masrafEkle, yakitKaydiEkle, hatirlatmaSil, hatirlatmaTamamlandiDegistir, masrafGuncelle, masrafSil, yakitKaydiGuncelle, yakitKaydiSil } from '@/data/altKayitlarRepo';
import { aracBagliKayitSayilariniGetir, aracEkle, aracGetir, aracGuncelle, aracSil, tumAraclariGetir } from '@/data/araclarRepo';
import { db } from '@/data/db';
import { BELGE_SINIRLARI } from '@/core/sabitler';
import { tumVerileriSifirla } from '@/data/yedeklemeRepo';

/**
 * Her testten önce tüm Dexie tablolarını temizler.
 * Ne yapar: Testlerin birbirinden izole çalışmasını sağlar.
 * Neye bağlı: src/data/db.ts içindeki 5 Dexie tablosuna.
 * Nasıl çalışır: Paralel olarak tüm tabloların içeriğini sıfırlar.
 */
async function tablolariTemizle(): Promise<void> {
  await Promise.all([
    db.araclar.clear(),
    db.yakit_kayitlari.clear(),
    db.masraflar.clear(),
    db.hatirlatmalar.clear(),
    db.belgeler.clear(),
  ]);
}

describe('araclarRepo — Dexie v1 CRUD ve kademeli silme', () => {
  beforeEach(async () => {
    await tablolariTemizle();
  });

  it('araç ekler, plakayı düzenler, okur ve günceller', async () => {
    const id = await aracEkle({
      marka: '  Renault  ',
      model: ' Clio ',
      yil: 2022,
      plaka: '34abc123',
      yakit_turu: 'benzin',
      guncel_km: 42500,
    });

    const eklenen = await aracGetir(id);
    expect(eklenen).toBeDefined();
    expect(eklenen?.marka).toBe('Renault');
    expect(eklenen?.model).toBe('Clio');
    expect(eklenen?.plaka).toBe('34 ABC 123');

    await aracGuncelle(id, { guncel_km: 43100, plaka: '06xyz99' });
    const guncel = await aracGetir(id);
    expect(guncel?.guncel_km).toBe(43100);
    expect(guncel?.plaka).toBe('06 XYZ 99');

    const liste = await tumAraclariGetir();
    expect(liste).toHaveLength(1);
  });

  it('aracı silerken yalnızca o araca bağlı tüm alt tablo kayıtlarını atomik olarak siler', async () => {
    const silinecekId = await aracEkle({
      marka: 'Toyota',
      model: 'Corolla',
      yil: 2020,
      plaka: '35 DEF 456',
      yakit_turu: 'hibrit',
      guncel_km: 68000,
    });

    const korunacakId = await aracEkle({
      marka: 'Volkswagen',
      model: 'Golf',
      yil: 2021,
      plaka: '06 KLM 789',
      yakit_turu: 'dizel',
      guncel_km: 51000,
    });

    await yakitKaydiEkle({
      arac_id: silinecekId,
      tarih: '2026-01-10',
      km: 68000,
      litre: 40,
      tutar: 1800,
      tam_depo: true,
    });
    await masrafEkle({
      arac_id: silinecekId,
      tarih: '2026-01-15',
      km: 68100,
      kategori: 'bakim',
      tutar: 6500,
      not: 'Periyodik bakım',
    });
    await hatirlatmaEkle({
      arac_id: silinecekId,
      tur: 'muayene',
      hedef_tarih: '2027-06-01',
      hedef_km: null,
      tamamlandi: false,
    });
    await belgeEkle({
      arac_id: silinecekId,
      tur: 'ruhsat',
      ad: 'ruhsat.txt',
      dosya: new Blob(['ornek ruhsat'], { type: 'text/plain' }),
      eklenme_tarihi: '2026-01-15',
    });

    // Diğer araca ait kayıt — silme işleminden etkilenmemeli
    await yakitKaydiEkle({
      arac_id: korunacakId,
      tarih: '2026-02-01',
      km: 51000,
      litre: 35,
      tutar: 1600,
      tam_depo: true,
    });

    const sayilar = await aracBagliKayitSayilariniGetir(silinecekId);
    expect(sayilar).toEqual({
      yakitSayisi: 1,
      masrafSayisi: 1,
      hatirlatmaSayisi: 1,
      belgeSayisi: 1,
    });

    await aracSil(silinecekId);

    expect(await aracGetir(silinecekId)).toBeUndefined();
    expect(await aracinYakitKayitlariniGetir(silinecekId)).toHaveLength(0);
    expect(await aracinMasraflariniGetir(silinecekId)).toHaveLength(0);
    expect(await aracinHatirlatmalariniGetir(silinecekId)).toHaveLength(0);
    expect(await aracinBelgeleriniGetir(silinecekId)).toHaveLength(0);

    // Korunacak araç ve kaydı yerinde durmalı
    expect(await aracGetir(korunacakId)).toBeDefined();
    expect(await aracinYakitKayitlariniGetir(korunacakId)).toHaveLength(1);
  });
});

describe('altKayitlarRepo — yakıt/masraf/hatırlatma CRUD ve otomatik KM güncelleme', () => {
  beforeEach(async () => {
    await Promise.all([
      db.araclar.clear(),
      db.yakit_kayitlari.clear(),
      db.masraflar.clear(),
      db.hatirlatmalar.clear(),
      db.belgeler.clear(),
    ]);
  });

  it('yakıt ve masraf eklendiğinde girilen km büyükse aracın guncel_km değerini yükseltir, küçükse düşürmez', async () => {
    const aracId = await aracEkle({
      marka: 'Toyota',
      model: 'Corolla',
      yil: 2021,
      plaka: '34 ABC 123',
      yakit_turu: 'hibrit',
      guncel_km: 50000,
    });

    // Daha küçük km -> araç km değişmemeli
    const yakit1Id = await yakitKaydiEkle({
      arac_id: aracId,
      tarih: '2026-12-01',
      km: 49500,
      litre: 38,
      tutar: 1700,
      tam_depo: true,
    });
    expect((await aracGetir(aracId))?.guncel_km).toBe(50000);

    // Daha büyük km -> araç km yükselmeli
    await yakitKaydiGuncelle(yakit1Id, { km: 51200 });
    expect((await aracGetir(aracId))?.guncel_km).toBe(51200);

    // Masraf kaydında daha büyük km -> araç km tekrar yükselmeli
    const masrafId = await masrafEkle({
      arac_id: aracId,
      tarih: '2026-12-15',
      km: 52000,
      kategori: 'yag',
      tutar: 2500,
      not: 'Motor yağı değişimi',
    });
    expect((await aracGetir(aracId))?.guncel_km).toBe(52000);

    await masrafGuncelle(masrafId, { km: 52800 });
    expect((await aracGetir(aracId))?.guncel_km).toBe(52800);

    await yakitKaydiSil(yakit1Id);
    await masrafSil(masrafId);
    expect(await aracinYakitKayitlariniGetir(aracId)).toHaveLength(0);
    expect(await aracinMasraflariniGetir(aracId)).toHaveLength(0);
  });

  it('hatırlatma ekler, tamamlandı işaretler ve siler', async () => {
    const aracId = await aracEkle({
      marka: 'Honda',
      model: 'Civic',
      yil: 2022,
      plaka: '06 DEF 456',
      yakit_turu: 'benzin',
      guncel_km: 30000,
    });

    const hatirlatmaId = await hatirlatmaEkle({
      arac_id: aracId,
      tur: 'ozel',
      hedef_tarih: '2027-02-01',
      hedef_km: 35000,
      tamamlandi: false,
      aciklama: 'Lastik rotasyonu',
    });

    await hatirlatmaTamamlandiDegistir(hatirlatmaId, true);
    const kayitlar = await aracinHatirlatmalariniGetir(aracId);
    expect(kayitlar).toHaveLength(1);
    expect(kayitlar[0]?.tamamlandi).toBe(true);
    expect(kayitlar[0]?.aciklama).toBe('Lastik rotasyonu');

    await hatirlatmaSil(hatirlatmaId);
    expect(await aracinHatirlatmalariniGetir(aracId)).toHaveLength(0);
  });
});

describe('belgelerRepo ve ekspertizRepo', () => {
  beforeEach(async () => {
    await tumVerileriSifirla();
  });

  it('10 MB üstü dosyayı ve desteklenmeyen MIME tipini reddeder', () => {
    const buyukTampon = new Uint8Array(BELGE_SINIRLARI.maxBoyutBayt + 1);
    const buyukBlob = new Blob([buyukTampon], { type: 'application/pdf' });
    expect(() => belgeDosyasiniDogrula(buyukBlob)).toThrow('10 MB');

    const gecersizBlob = new Blob(['test'], { type: 'application/x-msdownload' });
    expect(() => belgeDosyasiniDogrula(gecersizBlob)).toThrow('PDF');
  });

  it('geçerli belgeyi kaydeder, okur, siler ve araç silinince ekspertiz ile birlikte temizler', async () => {
    const aracId = await aracEkle({
      marka: 'Ford',
      model: 'Focus',
      yil: 2021,
      plaka: '34 KLM 321',
      yakit_turu: 'benzin',
      guncel_km: 48000,
    });

    const belgeId = await belgeKaydet({
      arac_id: aracId,
      tur: 'ruhsat',
      ad: 'ruhsat.png',
      dosya: new Blob([new Uint8Array([137, 80, 78, 71])], {
        type: 'image/png',
      }),
      eklenme_tarihi: '2027-01-01',
    });

    expect(await aracinBelgeleriniGetir(aracId)).toHaveLength(1);
    await belgeSil(belgeId);
    expect(await aracinBelgeleriniGetir(aracId)).toHaveLength(0);

    // Kademeli silme ekspertiz kayıtlarını da silmeli
    await ekspertizParcaDurumuKaydet(aracId, 'bagaj', 'boyali');
    expect(await aracinEkspertiziniGetir(aracId)).toHaveLength(1);

    await aracSil(aracId);
    expect(await aracinEkspertiziniGetir(aracId)).toHaveLength(0);
  });
});
