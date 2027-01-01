import { kmBicimlendir } from '@/calc/genelHesaplar';
import { bugunIsoTarih, gunFarkiHesapla, tarihBicimlendir } from '@/calc/bicimlendir';
import { METINLER } from '@/core/metinler';
import { HATIRLATMA_ESIKLERI } from '@/core/sabitler';
import type { Hatirlatma, HatirlatmaDurumBilgisi, HatirlatmaDurumKodu } from '@/core/tipler';

const DURUM_ONCELIGI: Record<HatirlatmaDurumKodu, number> = {
  gecikti: 0,
  acil: 1,
  yaklasiyor: 2,
  planlandi: 3,
  tamamlandi: 4,
};

const DURUM_ETIKETI: Record<HatirlatmaDurumKodu, string> = {
  gecikti: METINLER.hatirlatmalar.durumGecikti,
  acil: METINLER.hatirlatmalar.durumAcil,
  yaklasiyor: METINLER.hatirlatmalar.durumYaklasiyor,
  planlandi: METINLER.hatirlatmalar.durumPlanlandi,
  tamamlandi: METINLER.hatirlatmalar.durumTamamlandi,
};

/**
 * Tek bir hatırlatmanın tarihe ve/veya kilometreye göre aciliyet durumunu hesaplar.
 * Ne yapar: Hatırlatmayı Gecikti (kırmızı), Son 7 Gün / Acil (kırmızı), Yaklaşıyor (sarı), Planlandı veya Tamamlandı olarak sınıflandırır.
 * Neye bağlı: HATIRLATMA_ESIKLERI, gunFarkiHesapla, kmBicimlendir ve tarihBicimlendir yardımcıları.
 * Nasıl çalışır: Tarih ve km kurallarını ayrı ayrı değerlendirip daha acil olanı seçer, açıklayıcı metin oluşturur.
 */
export function hatirlatmaDurumuHesapla(
  hatirlatma: Hatirlatma,
  aracGuncelKm: number,
  referansIsoTarih: string = bugunIsoTarih(),
): HatirlatmaDurumBilgisi {
  const kalanGun = hatirlatma.hedef_tarih
    ? gunFarkiHesapla(hatirlatma.hedef_tarih, referansIsoTarih)
    : null;
  const kalanKm =
    hatirlatma.hedef_km !== null ? hatirlatma.hedef_km - aracGuncelKm : null;

  if (hatirlatma.tamamlandi) {
    const parcalar: string[] = [];
    if (hatirlatma.hedef_tarih) {
      parcalar.push(tarihBicimlendir(hatirlatma.hedef_tarih));
    }
    if (hatirlatma.hedef_km !== null) {
      parcalar.push(kmBicimlendir(hatirlatma.hedef_km));
    }
    return {
      kod: 'tamamlandi',
      etiket: DURUM_ETIKETI.tamamlandi,
      detayMetni: parcalar.join(' • ') || METINLER.hatirlatmalar.durumTamamlandi,
      kalanGun,
      kalanKm,
      oncelikSirasi: DURUM_ONCELIGI.tamamlandi,
    };
  }

  let tarihKodu: HatirlatmaDurumKodu | null = null;
  let kmKodu: HatirlatmaDurumKodu | null = null;
  const detayParcalari: string[] = [];

  if (kalanGun !== null) {
    if (kalanGun < 0) {
      tarihKodu = 'gecikti';
      detayParcalari.push(
        `${Math.abs(kalanGun)} gün gecikti (${tarihBicimlendir(hatirlatma.hedef_tarih)})`,
      );
    } else if (kalanGun === 0) {
      tarihKodu = 'acil';
      detayParcalari.push(`Bugün son gün (${tarihBicimlendir(hatirlatma.hedef_tarih)})`);
    } else if (kalanGun <= HATIRLATMA_ESIKLERI.acilGun) {
      tarihKodu = 'acil';
      detayParcalari.push(
        `${kalanGun} gün kaldı (${tarihBicimlendir(hatirlatma.hedef_tarih)})`,
      );
    } else if (kalanGun <= HATIRLATMA_ESIKLERI.yaklasanGun) {
      tarihKodu = 'yaklasiyor';
      detayParcalari.push(
        `${kalanGun} gün kaldı (${tarihBicimlendir(hatirlatma.hedef_tarih)})`,
      );
    } else {
      tarihKodu = 'planlandi';
      detayParcalari.push(
        `${kalanGun} gün var (${tarihBicimlendir(hatirlatma.hedef_tarih)})`,
      );
    }
  }

  if (kalanKm !== null && hatirlatma.hedef_km !== null) {
    if (kalanKm < 0) {
      kmKodu = 'gecikti';
      detayParcalari.push(
        `${kmBicimlendir(Math.abs(kalanKm))} aşıldı (Hedef: ${kmBicimlendir(hatirlatma.hedef_km)})`,
      );
    } else if (kalanKm === 0) {
      kmKodu = 'gecikti';
      detayParcalari.push(
        `Hedef kilometreye ulaşıldı (${kmBicimlendir(hatirlatma.hedef_km)})`,
      );
    } else if (kalanKm <= HATIRLATMA_ESIKLERI.yaklasanKm) {
      kmKodu = 'yaklasiyor';
      detayParcalari.push(
        `${kmBicimlendir(kalanKm)} kaldı (Hedef: ${kmBicimlendir(hatirlatma.hedef_km)})`,
      );
    } else {
      kmKodu = 'planlandi';
      detayParcalari.push(
        `${kmBicimlendir(kalanKm)} var (Hedef: ${kmBicimlendir(hatirlatma.hedef_km)})`,
      );
    }
  }

  let baskinKod: HatirlatmaDurumKodu = 'planlandi';
  if (tarihKodu && kmKodu) {
    baskinKod =
      DURUM_ONCELIGI[tarihKodu] <= DURUM_ONCELIGI[kmKodu] ? tarihKodu : kmKodu;
  } else if (tarihKodu) {
    baskinKod = tarihKodu;
  } else if (kmKodu) {
    baskinKod = kmKodu;
  }

  return {
    kod: baskinKod,
    etiket: DURUM_ETIKETI[baskinKod],
    detayMetni: detayParcalari.join(' • '),
    kalanGun,
    kalanKm,
    oncelikSirasi: DURUM_ONCELIGI[baskinKod],
  };
}

export interface DegerlendirilmisHatirlatma {
  hatirlatma: Hatirlatma;
  durum: HatirlatmaDurumBilgisi;
}

/**
 * Hatırlatmaları aciliyet önceliğine (Gecikti → Acil → Yaklaşıyor → Planlandı → Tamamlandı) göre sıralar.
 * Ne yapar: En kritik hatırlatmaların her zaman listenin üstünde görünmesini sağlar.
 * Neye bağlı: hatirlatmaDurumuHesapla fonksiyonuna ve araç güncel km bilgisine.
 * Nasıl çalışır: Aynı öncelikte daha yakın gün veya daha az kalan km üstte olacak şekilde sıralar.
 */
export function hatirlatmalariOnceligeGoreSirala(
  hatirlatmalar: readonly Hatirlatma[],
  aracKmHaritasi: ReadonlyMap<number, number>,
  referansIsoTarih: string = bugunIsoTarih(),
): DegerlendirilmisHatirlatma[] {
  return hatirlatmalar
    .map((hatirlatma) => ({
      hatirlatma,
      durum: hatirlatmaDurumuHesapla(
        hatirlatma,
        aracKmHaritasi.get(hatirlatma.arac_id) ?? 0,
        referansIsoTarih,
      ),
    }))
    .sort((a, b) => {
      if (a.durum.oncelikSirasi !== b.durum.oncelikSirasi) {
        return a.durum.oncelikSirasi - b.durum.oncelikSirasi;
      }
      const gunA = a.durum.kalanGun ?? Number.POSITIVE_INFINITY;
      const gunB = b.durum.kalanGun ?? Number.POSITIVE_INFINITY;
      if (gunA !== gunB) {
        return gunA - gunB;
      }
      const kmA = a.durum.kalanKm ?? Number.POSITIVE_INFINITY;
      const kmB = b.durum.kalanKm ?? Number.POSITIVE_INFINITY;
      if (kmA !== kmB) {
        return kmA - kmB;
      }
      return b.hatirlatma.id - a.hatirlatma.id;
    });
}

/**
 * Yalnızca dikkat gerektiren (gecikti, acil/son 7 gün veya yaklaşıyor) hatırlatmaları süzer.
 * Ne yapar: Ana Sayfa açılışındaki uyarı kartı için tamamlanmamış yaklaşan ve geciken hatırlatmaları verir.
 * Neye bağlı: hatirlatmalariOnceligeGoreSirala fonksiyonuna.
 * Nasıl çalışır: Öncelik sırasına dizip yalnızca `gecikti`, `acil` ve `yaklasiyor` kodlarını döndürür.
 */
export function dikkatGerektirenHatirlatmalariGetir(
  hatirlatmalar: readonly Hatirlatma[],
  aracKmHaritasi: ReadonlyMap<number, number>,
  referansIsoTarih: string = bugunIsoTarih(),
): DegerlendirilmisHatirlatma[] {
  return hatirlatmalariOnceligeGoreSirala(
    hatirlatmalar,
    aracKmHaritasi,
    referansIsoTarih,
  ).filter(
    ({ durum }) =>
      durum.kod === 'gecikti' ||
      durum.kod === 'acil' ||
      durum.kod === 'yaklasiyor',
  );
}
