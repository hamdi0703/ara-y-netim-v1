import { aracTamAdiOlustur, kmBicimlendir } from '@/calc/genelHesaplar';
import { sayiBicimlendir, tarihBicimlendir } from '@/calc/bicimlendir';
import { masrafKategorisiEtiketiGetir, hatirlatmaTuruEtiketiGetir } from '@/core/sabitler';
import type { Arac, Masraf, YakitKaydi, Hatirlatma } from '@/core/tipler';

const UTF8_BOM = '\uFEFF';

/**
 * Tek bir CSV hücresini RFC 4180 kurallarına göre kaçışlar.
 * Ne yapar: Noktalı virgül, çift tırnak veya satır sonu içeren değerleri güvenle tırnak içine alır.
 * Neye bağlı: Standart String işlemlerine.
 * Nasıl çalışır: Formül enjeksiyonu riski olan öneklerden ve özel karakterlerden koruyarak hücre metni üretir.
 */
function csvHucreKacis(deger: string): string {
  const guvenli = /^[=+\-@]/.test(deger) ? `'${deger}` : deger;
  if (/[";\r\n]/.test(guvenli)) {
    return `"${guvenli.replace(/"/g, '""')}"`;
  }
  return guvenli;
}

/**
 * Yakıt ve masraf kayıtlarından Excel uyumlu (UTF-8 BOM + `;` ayırıcılı) Türkçe CSV metni üretir.
 * Ne yapar: Tüm kayıtları kronolojik (yeniden eskiye) tek tabloda Türkçe başlık, tarih (gg.aa.yyyy) ve sayılarla hazırlar.
 * Neye bağlı: aracTamAdiOlustur, tarihBicimlendir, sayiBicimlendir ve masrafKategorisiEtiketiGetir fonksiyonlarına.
 * Nasıl çalışır: Metnin başına `\uFEFF` (UTF-8 BOM) ekler ki Excel Türkçe harfleri doğrudan doğru açsın.
 */
export function kayitlarCsvMetniOlustur(
  araclar: readonly Arac[],
  yakitKayitlari: readonly YakitKaydi[],
  masraflar: readonly Masraf[],
): string {
  const aracHaritasi = new Map(araclar.map((arac) => [arac.id, arac]));

  const basliklar = [
    'Kayıt Türü',
    'Araç',
    'Plaka',
    'Tarih',
    'Kilometre',
    'Kategori / Dolum',
    'Litre',
    'Tutar (TL)',
    'Not',
  ];

  interface CsvSatirVerisi {
    siraTarih: string;
    siraId: number;
    hucreler: string[];
  }

  const satirlar: CsvSatirVerisi[] = [];

  for (const yakit of yakitKayitlari) {
    const arac = aracHaritasi.get(yakit.arac_id);
    satirlar.push({
      siraTarih: yakit.tarih,
      siraId: yakit.id,
      hucreler: [
        'Yakıt',
        arac ? aracTamAdiOlustur(arac) : `Araç #${yakit.arac_id}`,
        arac?.plaka ?? '',
        tarihBicimlendir(yakit.tarih),
        String(yakit.km),
        yakit.tam_depo ? 'Tam Depo' : 'Yarım Dolum',
        sayiBicimlendir(yakit.litre, 2),
        sayiBicimlendir(yakit.tutar, 2),
        '',
      ],
    });
  }

  for (const masraf of masraflar) {
    const arac = aracHaritasi.get(masraf.arac_id);
    satirlar.push({
      siraTarih: masraf.tarih,
      siraId: masraf.id,
      hucreler: [
        'Masraf',
        arac ? aracTamAdiOlustur(arac) : `Araç #${masraf.arac_id}`,
        arac?.plaka ?? '',
        tarihBicimlendir(masraf.tarih),
        String(masraf.km),
        masrafKategorisiEtiketiGetir(masraf.kategori),
        '',
        sayiBicimlendir(masraf.tutar, 2),
        masraf.not,
      ],
    });
  }

  satirlar.sort(
    (a, b) => b.siraTarih.localeCompare(a.siraTarih) || b.siraId - a.siraId,
  );

  const csvSatirlari = [
    basliklar.map(csvHucreKacis).join(';'),
    ...satirlar.map((satir) => satir.hucreler.map(csvHucreKacis).join(';')),
  ];

  return `${UTF8_BOM}${csvSatirlari.join('\r\n')}\r\n`;
}

/**
 * Üretilen CSV metnini tarayıcıda tamamen yerel olarak indirir.
 * Ne yapar: İnternet bağlantısı olmadan UTF-8 BOM kodlamalı `.csv` dosyasını cihaza kaydeder.
 * Neye bağlı: Tarayıcı Blob, URL.createObjectURL ve document API'sine.
 * Nasıl çalışır: Geçici indirme bağlantısını tetikler ve nesne URL'ini hemen serbest bırakır.
 */
export function csvDosyasiIndir(csvMetni: string, dosyaAdi: string): void {
  const guvenliAd = dosyaAdi.endsWith('.csv') ? dosyaAdi : `${dosyaAdi}.csv`;
  const blob = new Blob([csvMetni], { type: 'text/csv;charset=utf-8' });
  const nesneUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = nesneUrl;
  link.download = guvenliAd;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(nesneUrl);
}

/**
 * ICS metin alanlarındaki özel RFC 5545 karakterlerini kaçışlar.
 * Ne yapar: Virgül, noktalı virgül, ters eğik çizgi ve satır sonlarını güvenli ICS metnine çevirir.
 * Neye bağlı: Standart String değişimlerine.
 * Nasıl çalışır: RFC 5545 kaçış kurallarını sırayla uygular.
 */
function icsMetinKacis(metin: string): string {
  return metin
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Bir ISO tarih (`YYYY-AA-GG`) için ertesi günü `YYYYMMDD` biçiminde hesaplar.
 * Ne yapar: RFC 5545 tam gün etkinlikleri için zorunlu olan dışlayıcı bitiş tarihini (`DTEND`) üretir.
 * Neye bağlı: Date.UTC fonksiyonuna.
 * Nasıl çalışır: Tarihe 1 UTC günü ekler ve tire olmadan biçimlendirir.
 */
function icsErtesiGunFormatla(isoTarih: string): string {
  const parcalar = isoTarih.split('-').map(Number);
  const yil = parcalar[0] ?? 2027;
  const ay = parcalar[1] ?? 1;
  const gun = parcalar[2] ?? 1;
  const ertesi = new Date(Date.UTC(yil, ay - 1, gun + 1));
  const y = ertesi.getUTCFullYear();
  const m = String(ertesi.getUTCMonth() + 1).padStart(2, '0');
  const d = String(ertesi.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

/**
 * Date nesnesini RFC 5545 UTC damga biçimine (`YYYYMMDDTHHMMSSZ`) çevirir.
 * Ne yapar: `DTSTAMP` alanı için standart UTC zaman damgası üretir.
 * Neye bağlı: Date UTC metotlarına.
 * Nasıl çalışır: Yıl, ay, gün, saat, dakika ve saniyeyi sıfır dolgulu birleştirir.
 */
function icsUtcDamga(tarih: Date): string {
  const y = tarih.getUTCFullYear();
  const m = String(tarih.getUTCMonth() + 1).padStart(2, '0');
  const d = String(tarih.getUTCDate()).padStart(2, '0');
  const s = String(tarih.getUTCHours()).padStart(2, '0');
  const dk = String(tarih.getUTCMinutes()).padStart(2, '0');
  const sn = String(tarih.getUTCSeconds()).padStart(2, '0');
  return `${y}${m}${d}T${s}${dk}${sn}Z`;
}

/**
 * Tarihli bir hatırlatma için standart RFC 5545 `.ics` takvim dosyası içeriği üretir.
 * Ne yapar: Apple Calendar, Google Calendar ve Outlook ile uyumlu tam gün etkinliği ve 7 gün önce uyarısı oluşturur.
 * Neye bağlı: Hatirlatma, Arac nesneleri ve hatirlatmaTuruEtiketiGetir fonksiyonuna.
 * Nasıl çalışır: Hedef tarihi yoksa hata fırlatır; varsa CRLF satır sonlu VCALENDAR metni döndürür.
 */
export function hatirlatmaIcsMetniOlustur(
  hatirlatma: Hatirlatma,
  arac?: Pick<Arac, 'marka' | 'model' | 'plaka'>,
  olusturmaTarihi: Date = new Date(),
): string {
  if (!hatirlatma.hedef_tarih) {
    throw new Error('Takvim dosyası oluşturmak için hedef tarih gereklidir.');
  }

  const turEtiketi = hatirlatmaTuruEtiketiGetir(hatirlatma.tur);
  const aracAdi = arac ? aracTamAdiOlustur(arac) : 'Araç';
  const baslik = hatirlatma.aciklama
    ? `${aracAdi} — ${turEtiketi}: ${hatirlatma.aciklama}`
    : `${aracAdi} — ${turEtiketi}`;

  const aciklamaSatirlari: string[] = [
    `Uygulama: OtoTakip`,
    `Araç: ${aracAdi}${arac?.plaka ? ` (${arac.plaka})` : ''}`,
    `Hatırlatma Türü: ${turEtiketi}`,
  ];
  if (hatirlatma.hedef_km !== null) {
    aciklamaSatirlari.push(`Hedef Kilometre: ${kmBicimlendir(hatirlatma.hedef_km)}`);
  }
  if (hatirlatma.aciklama) {
    aciklamaSatirlari.push(`Not: ${hatirlatma.aciklama}`);
  }

  const dtStart = hatirlatma.hedef_tarih.replace(/-/g, '');
  const dtEnd = icsErtesiGunFormatla(hatirlatma.hedef_tarih);
  const dtStamp = icsUtcDamga(olusturmaTarihi);
  const uid = `ototakip-hatirlatma-${hatirlatma.id}@ototakip.local`;

  const satirlar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//OtoTakip//Arac Takip PWA//TR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:${icsMetinKacis(baslik)}`,
    `DESCRIPTION:${icsMetinKacis(aciklamaSatirlari.join('\n'))}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsMetinKacis(`${baslik} (7 gün kaldı)`)}`,
    'TRIGGER:-P7D',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${satirlar.join('\r\n')}\r\n`;
}

/**
 * Üretilen `.ics` içeriğini tarayıcıda tamamen yerel olarak indirir.
 * Ne yapar: İnternet bağlantısı olmadan takvim dosyasını kullanıcının cihazına kaydeder.
 * Neye bağlı: Tarayıcı Blob, URL.createObjectURL ve document API'sine.
 * Nasıl çalışır: Geçici bir indirme bağlantısı tıklayıp bellekteki URL nesnesini hemen temizler.
 */
export function icsDosyasiIndir(icsMetni: string, dosyaAdi: string): void {
  const guvenliAd = dosyaAdi.endsWith('.ics') ? dosyaAdi : `${dosyaAdi}.ics`;
  const blob = new Blob([icsMetni], { type: 'text/calendar;charset=utf-8' });
  const nesneUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = nesneUrl;
  link.download = guvenliAd;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(nesneUrl);
}
