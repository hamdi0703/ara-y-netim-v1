import Dexie from 'dexie';
import JSZip from 'jszip';
import { beforeEach, describe, expect, it } from 'vitest';
import { hatirlatmaEkle, masrafEkle, yakitKaydiEkle } from '@/data/altKayitlarRepo';
import { aracEkle, aracGetir, tumAraclariGetir } from '@/data/araclarRepo';
import { aracinBelgeleriniGetir, belgeKaydet, aracinEkspertiziniGetir, aracinEkspertizRaporunuGetir, ekspertizKontrolKalemiKaydet, ekspertizParcaDurumuKaydet, ekspertizRaporUstBilgiKaydet } from '@/data/aracEkRepo';
import { OtoTakipDB, db } from '@/data/db';
import { tumVerileriSifirla, yedekVerisiniGeriYukle, yedekZipDogrula, yedekZipOlustur } from '@/data/yedeklemeRepo';

describe('yedeklemeRepo — ZIP yedekleme, atomik geri yükleme, bozuk ZIP ve Dexie v1→v2', () => {
  beforeEach(async () => {
    await tumVerileriSifirla();
  });

  it('tam yedek alır, tüm veriyi siler ve geri yüklediğinde kayıtlar ile belge dosyalarını eksiksiz getirir', async () => {
    const aracId = await aracEkle({
      marka: 'Renault',
      model: 'Megane',
      yil: 2022,
      plaka: '34 ŞĞÜ 123',
      yakit_turu: 'dizel',
      guncel_km: 64000,
      kasa_tipi: 'sedan',
      renk: 'lacivert',
      fotograf: new Blob(['ornek-foto-baytlari'], { type: 'image/jpeg' }),
    });

    await yakitKaydiEkle({
      arac_id: aracId,
      tarih: '2026-11-10',
      km: 64000,
      litre: 44.5,
      tutar: 2050,
      tam_depo: true,
    });
    await masrafEkle({
      arac_id: aracId,
      tarih: '2026-11-15',
      km: 64200,
      kategori: 'yag',
      tutar: 3200,
      not: 'Yağ ve filtre değişimi',
    });
    await hatirlatmaEkle({
      arac_id: aracId,
      tur: 'sigorta',
      hedef_tarih: '2027-08-01',
      hedef_km: null,
      tamamlandi: false,
      aciklama: 'Trafik poliçesi',
    });
    await ekspertizParcaDurumuKaydet(aracId, 'kaput', 'lokal_boyali', {
      mikron: 185,
      not: 'Ön uçta lokal boya',
    });
    await ekspertizParcaDurumuKaydet(aracId, 'sol_on_kapi', 'degisen', {
      mikron: 110,
      not: 'Yetkili serviste değişti',
    });
    await ekspertizRaporUstBilgiKaydet(aracId, {
      tarih: '2026-11-12',
      firma: 'TSE Oto Eksper',
      km: 64100,
      tramer_tutari: 12500,
      genel_not: 'Motor ve şasi sorunsuz.',
    });
    await ekspertizKontrolKalemiKaydet(
      aracId,
      'on_sasi_uclari',
      'sorunsuz',
      'İşlem yok',
    );

    const orijinalIcerik = 'Ornek PDF icerigi - Turkce: ğüşiöç';
    await belgeKaydet({
      arac_id: aracId,
      tur: 'police',
      ad: 'sigorta-policesi.pdf',
      dosya: new Blob([orijinalIcerik], { type: 'application/pdf' }),
      eklenme_tarihi: '2026-11-15',
    });

    // 1. Yedek al
    const zipBlob = await yedekZipOlustur();
    expect(zipBlob.size).toBeGreaterThan(0);

    // 2. Tüm veriyi sil
    await tumVerileriSifirla();
    expect(await tumAraclariGetir()).toHaveLength(0);
    expect(await aracinBelgeleriniGetir(aracId)).toHaveLength(0);
    expect(await aracinEkspertiziniGetir(aracId)).toHaveLength(0);

    // 3. Doğrula ve geri yükle
    const dogrulanmis = await yedekZipDogrula(zipBlob);
    expect(dogrulanmis.semaSurumu).toBe(3);
    expect(dogrulanmis.araclar).toHaveLength(1);
    expect(dogrulanmis.belgeler).toHaveLength(1);
    expect(dogrulanmis.ekspertiz).toHaveLength(2);
    expect(dogrulanmis.ekspertiz_raporlari).toHaveLength(1);

    await yedekVerisiniGeriYukle(dogrulanmis);

    // 4. Eksiksiz geri geldiğini doğrula
    const geriArac = await aracGetir(aracId);
    expect(geriArac?.marka).toBe('Renault');
    expect(geriArac?.guncel_km).toBe(64200);
    expect(geriArac?.kasa_tipi).toBe('sedan');
    expect(geriArac?.renk).toBe('lacivert');
    expect(await geriArac?.fotograf?.text()).toBe('ornek-foto-baytlari');

    const geriEkspertiz = await aracinEkspertiziniGetir(aracId);
    expect(geriEkspertiz).toHaveLength(2);
    const kaputKaydi = geriEkspertiz.find((k) => k.parca === 'kaput');
    expect(kaputKaydi?.durum).toBe('lokal_boyali');
    expect(kaputKaydi?.mikron).toBe(185);

    const geriRapor = await aracinEkspertizRaporunuGetir(aracId);
    expect(geriRapor?.firma).toBe('TSE Oto Eksper');
    expect(geriRapor?.tramer_tutari).toBe(12500);
    expect(geriRapor?.kontroller['on_sasi_uclari']?.durum).toBe('sorunsuz');

    const geriBelgeler = await aracinBelgeleriniGetir(aracId);
    expect(geriBelgeler).toHaveLength(1);
    expect(geriBelgeler[0]?.ad).toBe('sigorta-policesi.pdf');
    expect(await geriBelgeler[0]?.dosya.text()).toBe(orijinalIcerik);
  });

  it('bozuk ZIP, eksik yedek.json, uyumsuz şema sürümü veya eksik belge dosyasında mevcut veriyi değiştirmez', async () => {
    const mevcutAracId = await aracEkle({
      marka: 'Toyota',
      model: 'Yaris',
      yil: 2020,
      plaka: '06 ABC 999',
      yakit_turu: 'hibrit',
      guncel_km: 41000,
    });

    // 1. Tamamen bozuk ikili veri
    const bozukBayt = new Uint8Array([1, 2, 3, 4, 5, 6]);
    await expect(yedekZipDogrula(bozukBayt)).rejects.toThrow();

    // 2. yedek.json içermeyen geçerli ZIP
    const bosZip = new JSZip();
    bosZip.file('alakasiz.txt', 'merhaba');
    const bosZipBayt = await bosZip.generateAsync({ type: 'uint8array' });
    await expect(yedekZipDogrula(bosZipBayt)).rejects.toThrow('yedek.json');

    // 3. Uyumsuz şema sürümü
    const uyumsuzZip = new JSZip();
    uyumsuzZip.file(
      'yedek.json',
      JSON.stringify({
        uygulama: 'OtoTakip',
        semaSurumu: 99,
        olusturulmaTarihi: '2027-01-01T00:00:00Z',
        tablolar: {
          araclar: [],
          yakit_kayitlari: [],
          masraflar: [],
          hatirlatmalar: [],
          belgeler: [],
          ekspertiz: [],
        },
      }),
    );
    const uyumsuzBayt = await uyumsuzZip.generateAsync({ type: 'uint8array' });
    await expect(yedekZipDogrula(uyumsuzBayt)).rejects.toThrow('şema sürümü');

    // 4. Belge metası var ama ZIP içinde dosya eksik
    const eksikBelgeZip = new JSZip();
    eksikBelgeZip.file(
      'yedek.json',
      JSON.stringify({
        uygulama: 'OtoTakip',
        semaSurumu: 2,
        olusturulmaTarihi: '2027-01-01T00:00:00Z',
        tablolar: {
          araclar: [
            {
              id: 1,
              marka: 'Test',
              model: 'Arac',
              yil: 2021,
              plaka: '',
              yakit_turu: 'benzin',
              guncel_km: 1000,
            },
          ],
          yakit_kayitlari: [],
          masraflar: [],
          hatirlatmalar: [],
          belgeler: [
            {
              id: 1,
              arac_id: 1,
              tur: 'ruhsat',
              ad: 'ruhsat.pdf',
              eklenme_tarihi: '2027-01-01',
              dosyaYolu: 'dosyalar/1-ruhsat.pdf',
              mimeTipi: 'application/pdf',
            },
          ],
          ekspertiz: [],
        },
      }),
    );
    const eksikBelgeBayt = await eksikBelgeZip.generateAsync({
      type: 'uint8array',
    });
    await expect(yedekZipDogrula(eksikBelgeBayt)).rejects.toThrow('eksik');

    // Mevcut veri hiçbir şekilde değişmemiş olmalı
    const arac = await aracGetir(mevcutAracId);
    expect(arac?.marka).toBe('Toyota');
    expect(await db.araclar.count()).toBe(1);
  });

  it('Dexie sürüm 1 veritabanı sürüm 2 ile açıldığında eski verileri korur ve ekspertiz tablosunu ekler', async () => {
    const gecisDbAdi = `OtoTakipGecisTest_${Date.now()}`;

    // Önce sürüm 1 şemasıyla aç ve veri ekle
    const v1Db = new Dexie(gecisDbAdi);
    v1Db.version(1).stores({
      araclar: '++id, marka, model, yil, plaka, yakit_turu, guncel_km',
      yakit_kayitlari: '++id, arac_id, tarih, km, litre, tutar, tam_depo',
      masraflar: '++id, arac_id, tarih, km, kategori, tutar, not',
      hatirlatmalar: '++id, arac_id, tur, hedef_tarih, hedef_km, tamamlandi',
      belgeler: '++id, arac_id, tur, ad, eklenme_tarihi',
    });
    await v1Db.open();
    const eklenenId = (await v1Db.table('araclar').add({
      marka: 'Volkswagen',
      model: 'Passat',
      yil: 2019,
      plaka: '35 XYZ 456',
      yakit_turu: 'dizel',
      guncel_km: 120000,
    })) as number;
    v1Db.close();

    // Şimdi sürüm 2 (OtoTakipDB) ile aç
    const v2Db = new OtoTakipDB(gecisDbAdi);
    await v2Db.open();
    const eskiArac = await v2Db.araclar.get(eklenenId);
    expect(eskiArac?.marka).toBe('Volkswagen');
    expect(eskiArac?.guncel_km).toBe(120000);

    // Yeni sürüm 2 ekspertiz tablosu sorunsuz çalışmalı
    await v2Db.ekspertiz.add({
      arac_id: eklenenId,
      parca: 'tavan',
      durum: 'orijinal',
    });
    expect(await v2Db.ekspertiz.where('arac_id').equals(eklenenId).count()).toBe(
      1,
    );

    v2Db.close();
    await Dexie.delete(gecisDbAdi);
  });
});
