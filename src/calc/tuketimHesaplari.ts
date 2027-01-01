import { METINLER } from '@/core/metinler';
import type { TuketimAnalizi, TuketimAraligi, TuketimHataNedeni, YakitKaydi } from '@/core/tipler';

/**
 * Yakıt kayıtlarını kronolojik olarak sıralar.
 * Ne yapar: Tüketim hesabının doğru sırayla yapılabilmesi için kayıtları tarih, km ve kimliğe göre sıralar.
 * Neye bağlı: YakitKaydi tipine.
 * Nasıl çalışır: Orijinal diziyi bozmadan yeni bir sıralı kopya döndürür.
 */
export function yakitKayitlariniKronolojikSirala(
  kayitlar: readonly YakitKaydi[],
): YakitKaydi[] {
  return [...kayitlar].sort((a, b) => {
    const tarihFarki = a.tarih.localeCompare(b.tarih);
    if (tarihFarki !== 0) {
      return tarihFarki;
    }
    const kmFarki = a.km - b.km;
    if (kmFarki !== 0) {
      return kmFarki;
    }
    return a.id - b.id;
  });
}

/**
 * İki tam dolum arasındaki yakıt tüketimini (L/100 km) ve km başı yakıt maliyetini (TL/km) hesaplar.
 * Ne yapar: İlk tam dolumu referans alır, aradaki yarım dolumları bir sonraki tam doluma ekler; hem genel ağırlıklı ortalamayı hem son dolum aralığını döndürür.
 * Neye bağlı: src/core/metinler.ts ve src/core/tipler.ts tanımlarına.
 * Nasıl çalışır: Yetersiz veri, sıfır km veya geriye giden km durumlarında yanıltıcı sonuç üretmez ve Türkçe nedenini bildirir.
 */
export function yakitTuketimiHesapla(
  kayitlar: readonly YakitKaydi[],
): TuketimAnalizi {
  const bosSonuc = (
    hataNedeni: TuketimHataNedeni,
    nedenMesaji: string,
    uyarilar: string[] = [],
  ): TuketimAnalizi => ({
    gecerli: false,
    hataNedeni,
    nedenMesaji,
    genelOrtalamaTuketim: null,
    genelKmBasiMaliyet: null,
    sonAralik: null,
    araliklar: [],
    toplamGidilenKm: 0,
    toplamLitre: 0,
    toplamTutar: 0,
    uyarilar,
  });

  if (kayitlar.length < 2) {
    return bosSonuc('yetersiz_veri', METINLER.tuketim.yetersizKayit);
  }

  const sirali = yakitKayitlariniKronolojikSirala(kayitlar);
  const tamDolumSayisi = sirali.filter((k) => k.tam_depo).length;

  if (tamDolumSayisi === 0) {
    return bosSonuc('yetersiz_veri', METINLER.tuketim.yetersizKayit);
  }
  if (tamDolumSayisi === 1) {
    return bosSonuc('yetersiz_veri', METINLER.tuketim.tekTamDolum);
  }

  const araliklar: TuketimAraligi[] = [];
  const uyarilar: string[] = [];
  let sonHataNedeni: TuketimHataNedeni | null = null;
  let sonHataMesaji: string | null = null;

  let baslangicTam: YakitKaydi | null = null;
  let oncekiKm: number | null = null;
  let birikenLitre = 0;
  let birikenTutar = 0;
  let yarimDolumSayisi = 0;
  let aralikIcindeGeriyeGitti = false;

  for (const kayit of sirali) {
    if (!baslangicTam) {
      if (kayit.tam_depo) {
        // İlk tam dolumun litresi ve tutarı referans başlangıç olduğu için sayılmaz
        baslangicTam = kayit;
        oncekiKm = kayit.km;
        birikenLitre = 0;
        birikenTutar = 0;
        yarimDolumSayisi = 0;
        aralikIcindeGeriyeGitti = false;
      }
      continue;
    }

    if (oncekiKm !== null && kayit.km < oncekiKm) {
      aralikIcindeGeriyeGitti = true;
    }
    oncekiKm = kayit.km;

    if (!kayit.tam_depo) {
      // Aradaki yarım dolumlar bir sonraki tam doluma eklenir
      birikenLitre += kayit.litre;
      birikenTutar += kayit.tutar;
      yarimDolumSayisi += 1;
      continue;
    }

    // Yeni tam dolum bulundu: önceki tam dolum ile bu tam dolum arasındaki aralığı değerlendir
    const gidilenKm = kayit.km - baslangicTam.km;

    if (aralikIcindeGeriyeGitti || gidilenKm < 0) {
      sonHataNedeni = 'geriye_giden_km';
      sonHataMesaji = METINLER.tuketim.geriyeGidenKm;
      uyarilar.push(METINLER.tuketim.geriyeGidenKm);
    } else if (gidilenKm === 0) {
      sonHataNedeni = 'sifir_km';
      sonHataMesaji = METINLER.tuketim.sifirKm;
      uyarilar.push(METINLER.tuketim.sifirKm);
    } else {
      const toplamLitre = birikenLitre + kayit.litre;
      const toplamTutar = birikenTutar + kayit.tutar;
      const tuketim100Km = (toplamLitre / gidilenKm) * 100;
      const kmBasiMaliyet = toplamTutar / gidilenKm;

      araliklar.push({
        baslangicKayitId: baslangicTam.id,
        bitisKayitId: kayit.id,
        baslangicTarih: baslangicTam.tarih,
        bitisTarih: kayit.tarih,
        baslangicKm: baslangicTam.km,
        bitisKm: kayit.km,
        gidilenKm,
        toplamLitre,
        toplamTutar,
        yarimDolumSayisi,
        tuketim100Km,
        kmBasiMaliyet,
      });
    }

    // Bu tam dolum bir sonraki aralığın yeni referans başlangıcı olur
    baslangicTam = kayit;
    oncekiKm = kayit.km;
    birikenLitre = 0;
    birikenTutar = 0;
    yarimDolumSayisi = 0;
    aralikIcindeGeriyeGitti = false;
  }

  const tekilUyarilar = Array.from(new Set(uyarilar));

  if (araliklar.length === 0) {
    return bosSonuc(
      sonHataNedeni ?? 'yetersiz_veri',
      sonHataMesaji ?? METINLER.tuketim.yetersizKayit,
      tekilUyarilar,
    );
  }

  const toplamGidilenKm = araliklar.reduce(
    (toplam, aralik) => toplam + aralik.gidilenKm,
    0,
  );
  const toplamLitre = araliklar.reduce(
    (toplam, aralik) => toplam + aralik.toplamLitre,
    0,
  );
  const toplamTutar = araliklar.reduce(
    (toplam, aralik) => toplam + aralik.toplamTutar,
    0,
  );

  const genelOrtalamaTuketim = (toplamLitre / toplamGidilenKm) * 100;
  const genelKmBasiMaliyet = toplamTutar / toplamGidilenKm;
  const sonAralik = araliklar[araliklar.length - 1] ?? null;

  return {
    gecerli: true,
    hataNedeni: null,
    nedenMesaji: null,
    genelOrtalamaTuketim,
    genelKmBasiMaliyet,
    sonAralik,
    araliklar,
    toplamGidilenKm,
    toplamLitre,
    toplamTutar,
    uyarilar: tekilUyarilar,
  };
}
