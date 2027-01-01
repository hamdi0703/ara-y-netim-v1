import dejaVuKalinUrl from 'dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf?url';
import dejaVuNormalUrl from 'dejavu-fonts-ttf/ttf/DejaVuSans.ttf?url';
import { jsPDF } from 'jspdf';
import { aracTamAdiOlustur, kmBicimlendir, ekspertizOzetiHesapla } from '@/calc/genelHesaplar';
import { bugunIsoTarih, kmBasiMaliyetBicimlendir, litreBicimlendir, tarihBicimlendir, tlBicimlendir, tuketimBicimlendir } from '@/calc/bicimlendir';
import { yakitTuketimiHesapla } from '@/calc/tuketimHesaplari';
import { UYGULAMA_BILGISI, ekspertizParcaAdiGetir, masrafKategorisiEtiketiGetir, yakitTuruEtiketiGetir } from '@/core/sabitler';
import type { Arac, EkspertizKaydi, Masraf, YakitKaydi } from '@/core/tipler';

export interface PdfGomuluFontlar {
  normalBase64: string;
  kalinBase64: string;
}

export interface AracPdfVerisi {
  arac: Arac;
  yakitKayitlari: readonly YakitKaydi[];
  masraflar: readonly Masraf[];
  ekspertiz: readonly EkspertizKaydi[];
  olusturmaTarihiIso?: string;
}

let onbellekFontlar: PdfGomuluFontlar | null = null;

/**
 * Uint8Array ikili verisini tarayıcı ve Node uyumlu biçimde Base64 metnine çevirir.
 * Ne yapar: jsPDF VFS (sanal dosya sistemi) için TTF font baytlarını Base64'e kodlar.
 * Neye bağlı: Tarayıcı `btoa` API'sine.
 * Nasıl çalışır: Büyük dizilerde çağrı yığını taşmasını önlemek için parçalar halinde dönüştürür.
 */
function baytlariBase64Yap(baytlar: Uint8Array): string {
  const parcaBoyutu = 0x8000;
  let ikiliMetin = '';
  for (let i = 0; i < baytlar.length; i += parcaBoyutu) {
    const dilim = baytlar.subarray(i, i + parcaBoyutu);
    ikiliMetin += String.fromCharCode(...dilim);
  }
  return btoa(ikiliMetin);
}

/**
 * Yerel olarak paketlenmiş DejaVuSans TrueType fontlarını tarayıcı önbelleğinden yükler.
 * Ne yapar: Sıfır CDN ile tam Türkçe karakter destekli normal ve kalın yazı tiplerini hazırlar.
 * Neye bağlı: Vite ile paketlenen `dejavu-fonts-ttf` yerel URL'lerine ve `fetch` API'sine.
 * Nasıl çalışır: İlk çağrıda yerel varlıkları yükler, sonucu bellek önbelleğinde tutar.
 */
async function yerelPdfFontlariniYukle(): Promise<PdfGomuluFontlar> {
  if (onbellekFontlar) {
    return onbellekFontlar;
  }
  const [normalYanit, kalinYanit] = await Promise.all([
    fetch(dejaVuNormalUrl),
    fetch(dejaVuKalinUrl),
  ]);
  if (!normalYanit.ok || !kalinYanit.ok) {
    throw new Error('Türkçe PDF yazı tipi yerel paketten yüklenemedi.');
  }
  const [normalTampon, kalinTampon] = await Promise.all([
    normalYanit.arrayBuffer(),
    kalinYanit.arrayBuffer(),
  ]);
  onbellekFontlar = {
    normalBase64: baytlariBase64Yap(new Uint8Array(normalTampon)),
    kalinBase64: baytlariBase64Yap(new Uint8Array(kalinTampon)),
  };
  return onbellekFontlar;
}

/**
 * Seçili aracın kimlik, ekspertiz, tüketim, masraf ve yakıt geçmişini Türkçe karakter destekli PDF olarak üretir.
 * Ne yapar: Gömülü DejaVuSans yazı tipiyle tüm Türkçe harfleri eksiksiz basan çok sayfalı PDF bayt dizisi oluşturur.
 * Neye bağlı: jspdf, yerelPdfFontlariniYukle, yakitTuketimiHesapla ve ekspertizOzetiHesapla fonksiyonlarına.
 * Nasıl çalışır: Sayfa taşmalarını otomatik yöneterek temiz bölümlü bir araç geçmişi raporu döndürür.
 */
export async function aracGecmisiPdfOlustur(
  veri: AracPdfVerisi,
  ozelFontlar?: PdfGomuluFontlar,
): Promise<Uint8Array> {
  const fontlar = ozelFontlar ?? (await yerelPdfFontlariniYukle());
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.addFileToVFS('DejaVuSans.ttf', fontlar.normalBase64);
  doc.addFont('DejaVuSans.ttf', 'DejaVuSans', 'normal');
  doc.addFileToVFS('DejaVuSans-Bold.ttf', fontlar.kalinBase64);
  doc.addFont('DejaVuSans-Bold.ttf', 'DejaVuSans', 'bold');
  doc.setFont('DejaVuSans', 'normal');

  const solKenar = 15;
  const sayfaGenislik = 210;
  const icerikGenislik = sayfaGenislik - solKenar * 2;
  const altSinir = 278;
  let y = 18;

  const sayfaKontrol = (gerekliYukseklik: number): void => {
    if (y + gerekliYukseklik > altSinir) {
      doc.addPage();
      y = 18;
    }
  };

  const bolumBasligi = (baslik: string): void => {
    sayfaKontrol(14);
    y += 4;
    doc.setFont('DejaVuSans', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(3, 105, 161);
    doc.text(baslik, solKenar, y);
    y += 2;
    doc.setDrawColor(203, 213, 225);
    doc.line(solKenar, y, solKenar + icerikGenislik, y);
    y += 6;
    doc.setTextColor(15, 23, 42);
    doc.setFont('DejaVuSans', 'normal');
    doc.setFontSize(9.5);
  };

  const olusturmaTarihi = tarihBicimlendir(
    veri.olusturmaTarihiIso ?? bugunIsoTarih(),
  );
  const aracAdi = aracTamAdiOlustur(veri.arac);

  // Üst Başlık
  doc.setFont('DejaVuSans', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(3, 105, 161);
  doc.text(`${UYGULAMA_BILGISI.ad} — Araç Geçmişi Raporu`, solKenar, y);
  y += 6;

  doc.setFont('DejaVuSans', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Oluşturulma Tarihi: ${olusturmaTarihi}`, solKenar, y);
  y += 6;

  // 1. Araç Bilgileri
  bolumBasligi('1. Araç Bilgileri');
  const bilgiSatirlari = [
    `Araç: ${aracAdi} (${veri.arac.yil})`,
    `Plaka: ${veri.arac.plaka || 'Girilmedi'}`,
    `Yakıt Türü: ${yakitTuruEtiketiGetir(veri.arac.yakit_turu)}`,
    `Güncel Kilometre: ${kmBicimlendir(veri.arac.guncel_km)}`,
  ];
  for (const satir of bilgiSatirlari) {
    sayfaKontrol(6);
    doc.text(satir, solKenar, y);
    y += 5.5;
  }

  // 2. Yakıt Tüketimi Özeti
  bolumBasligi('2. Yakıt Tüketimi ve Maliyet Özeti');
  const tuketim = yakitTuketimiHesapla(veri.yakitKayitlari);
  if (
    tuketim.gecerli &&
    tuketim.genelOrtalamaTuketim !== null &&
    tuketim.genelKmBasiMaliyet !== null
  ) {
    doc.text(
      `Genel Ortalama Tüketim: ${tuketimBicimlendir(tuketim.genelOrtalamaTuketim)} (${kmBasiMaliyetBicimlendir(tuketim.genelKmBasiMaliyet)})`,
      solKenar,
      y,
    );
    y += 5.5;
    if (tuketim.sonAralik) {
      doc.text(
        `Son Dolum Aralığı (${tarihBicimlendir(tuketim.sonAralik.bitisTarih)}): ${tuketimBicimlendir(tuketim.sonAralik.tuketim100Km)} (${kmBasiMaliyetBicimlendir(tuketim.sonAralik.kmBasiMaliyet)})`,
        solKenar,
        y,
      );
      y += 5.5;
    }
  } else {
    const sarilmis = doc.splitTextToSize(
      tuketim.nedenMesaji ?? 'Yeterli yakıt verisi bulunmuyor.',
      icerikGenislik,
    ) as string[];
    sayfaKontrol(sarilmis.length * 5);
    doc.text(sarilmis, solKenar, y);
    y += sarilmis.length * 5 + 1;
  }

  // 3. Ekspertiz Özeti
  bolumBasligi('3. Kaporta / Boya Ekspertiz Durumu');
  const ekspertizOzeti = ekspertizOzetiHesapla(veri.ekspertiz);
  doc.text(
    `Orijinal: ${ekspertizOzeti.orijinalSayisi} parça | Boyalı: ${ekspertizOzeti.boyaliSayisi} parça | Değişen: ${ekspertizOzeti.degisenSayisi} parça`,
    solKenar,
    y,
  );
  y += 5.5;

  if (ekspertizOzeti.boyaliParcalar.length > 0) {
    const boyaliMetin = `Boyalı Parçalar: ${ekspertizOzeti.boyaliParcalar.map(ekspertizParcaAdiGetir).join(', ')}`;
    const satirlar = doc.splitTextToSize(boyaliMetin, icerikGenislik) as string[];
    sayfaKontrol(satirlar.length * 5);
    doc.text(satirlar, solKenar, y);
    y += satirlar.length * 5 + 1;
  }
  if (ekspertizOzeti.degisenParcalar.length > 0) {
    const degisenMetin = `Değişen Parçalar: ${ekspertizOzeti.degisenParcalar.map(ekspertizParcaAdiGetir).join(', ')}`;
    const satirlar = doc.splitTextToSize(degisenMetin, icerikGenislik) as string[];
    sayfaKontrol(satirlar.length * 5);
    doc.text(satirlar, solKenar, y);
    y += satirlar.length * 5 + 1;
  }

  // 4. Masraf Geçmişi
  bolumBasligi(`4. Masraf Kayıtları (${veri.masraflar.length} kayıt)`);
  if (veri.masraflar.length === 0) {
    doc.text('Bu araç için masraf kaydı bulunmuyor.', solKenar, y);
    y += 6;
  } else {
    const siraliMasraflar = [...veri.masraflar].sort((a, b) =>
      b.tarih.localeCompare(a.tarih),
    );
    const toplamMasraf = siraliMasraflar.reduce((t, m) => t + m.tutar, 0);
    doc.setFont('DejaVuSans', 'bold');
    doc.text(`Toplam Masraf: ${tlBicimlendir(toplamMasraf)}`, solKenar, y);
    doc.setFont('DejaVuSans', 'normal');
    y += 6;

    for (const masraf of siraliMasraflar) {
      const temelSatir = `${tarihBicimlendir(masraf.tarih)} | ${masrafKategorisiEtiketiGetir(masraf.kategori)} | ${kmBicimlendir(masraf.km)} | ${tlBicimlendir(masraf.tutar)}${masraf.not ? ` — ${masraf.not}` : ''}`;
      const satirlar = doc.splitTextToSize(temelSatir, icerikGenislik) as string[];
      sayfaKontrol(satirlar.length * 5 + 1);
      doc.text(satirlar, solKenar, y);
      y += satirlar.length * 4.8 + 1.2;
    }
  }

  // 5. Yakıt Geçmişi
  bolumBasligi(`5. Yakıt Kayıtları (${veri.yakitKayitlari.length} kayıt)`);
  if (veri.yakitKayitlari.length === 0) {
    doc.text('Bu araç için yakıt kaydı bulunmuyor.', solKenar, y);
    y += 6;
  } else {
    const siraliYakitlar = [...veri.yakitKayitlari].sort((a, b) =>
      b.tarih.localeCompare(a.tarih),
    );
    for (const yakit of siraliYakitlar) {
      const satir = `${tarihBicimlendir(yakit.tarih)} | ${kmBicimlendir(yakit.km)} | ${litreBicimlendir(yakit.litre)} | ${tlBicimlendir(yakit.tutar)} | ${yakit.tam_depo ? 'Tam Depo' : 'Yarım Dolum'}`;
      const sarilmis = doc.splitTextToSize(satir, icerikGenislik) as string[];
      sayfaKontrol(sarilmis.length * 5 + 1);
      doc.text(sarilmis, solKenar, y);
      y += sarilmis.length * 4.8 + 1.2;
    }
  }

  const ciktiTampon = doc.output('arraybuffer');
  return new Uint8Array(ciktiTampon);
}

/**
 * Üretilen PDF bayt dizisini tarayıcıda yerel olarak indirir.
 * Ne yapar: İnternetsiz oluşturulan araç geçmişi PDF raporunu cihaza kaydeder.
 * Neye bağlı: Tarayıcı Blob, URL.createObjectURL ve document API'sine.
 * Nasıl çalışır: Geçici indirme bağlantısı tıklayıp bellekteki URL'i temizler.
 */
export function pdfDosyasiIndir(
  pdfBaytlari: Uint8Array,
  dosyaAdi: string,
): void {
  const guvenliAd = dosyaAdi.endsWith('.pdf') ? dosyaAdi : `${dosyaAdi}.pdf`;
  const tampon = new ArrayBuffer(pdfBaytlari.byteLength);
  new Uint8Array(tampon).set(pdfBaytlari);
  const blob = new Blob([tampon], { type: 'application/pdf' });
  const nesneUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = nesneUrl;
  link.download = guvenliAd;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(nesneUrl);
}
