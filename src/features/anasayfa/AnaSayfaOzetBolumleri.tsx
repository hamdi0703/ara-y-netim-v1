import * as React from 'react';
import { Bell, Plus, AlertCircle, ChevronRight } from 'lucide-react';
import { dikkatGerektirenHatirlatmalariGetir } from '@/calc/hatirlatmaHesaplari';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { METINLER } from '@/core/metinler';
import type { Arac, Hatirlatma, Masraf, YakitKaydi } from '@/core/tipler';
import { hatirlatmaTamamlandiDegistir } from '@/data/altKayitlarRepo';
import { HatirlatmaKarti } from '@/features/hatirlatmalar/HatirlatmaKarti';
import { kmBasiMaliyetBicimlendir, tarihBicimlendir, tlBicimlendir, tuketimBicimlendir } from '@/calc/bicimlendir';
import { buAyinMasrafToplami, buAyinYakitToplami, birlesikKayitlariOlustur } from '@/calc/raporHesaplari';
import { yakitTuketimiHesapla } from '@/calc/tuketimHesaplari';
import { Ikon, BosDurum } from '@/components/common/DurumVeBaslik';
import { BilgiIpucu } from '@/components/common/BilgiIpucu';
import { Link } from 'react-router-dom';
import { ROTALAR } from '@/core/sabitler';
import { MasrafKayitKarti, YakitKayitKarti } from '@/features/kayitlar/KayitKartlari';

export interface YaklasanHatirlatmalarKartiProps {
  hatirlatmalar: Hatirlatma[];
  araclar: Arac[];
  onHatirlatmaEkle: () => void;
}

/**
 * Ana Sayfa açılışında yaklaşan (sarı) ve geciken/son 7 gün (kırmızı) hatırlatmaları öne çıkaran bölüm.
 * Ne yapar: Tüm araçlardaki acil ve yaklaşan hatırlatmaları öncelik sırasıyla gösterir; tamamlandı ve .ics indirme sunar.
 * Neye bağlı: dikkatGerektirenHatirlatmalariGetir, HatirlatmaKarti ve hatirlatmaTamamlandiDegistir fonksiyonuna.
 * Nasıl çalışır: Dikkat gerektiren öğe yoksa sakin bir durum mesajı ve hızlı ekleme düğmesi gösterir.
 */
export function YaklasanHatirlatmalarKarti({
  hatirlatmalar,
  araclar,
  onHatirlatmaEkle,
}: YaklasanHatirlatmalarKartiProps): React.ReactElement {
  const aracHaritasi = React.useMemo(
    () => new Map(araclar.map((arac) => [arac.id, arac])),
    [araclar],
  );
  const aracKmHaritasi = React.useMemo(
    () => new Map(araclar.map((arac) => [arac.id, arac.guncel_km])),
    [araclar],
  );

  const dikkatListesi = React.useMemo(
    () => dikkatGerektirenHatirlatmalariGetir(hatirlatmalar, aracKmHaritasi),
    [hatirlatmalar, aracKmHaritasi],
  );

  return (
    <section aria-labelledby="yaklasan-hatirlatmalar-baslik" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="yaklasan-hatirlatmalar-baslik"
          className="text-lg font-semibold tracking-tight text-foreground"
        >
          {METINLER.anaSayfa.hatirlatmalarBaslik}
        </h2>
        <Button size="sm" variant="outline" onClick={onHatirlatmaEkle}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{METINLER.kayitlar.hatirlatmaEkle}</span>
        </Button>
      </div>

      {dikkatListesi.length === 0 ? (
        <Card>
          <CardContent className="flex items-center gap-3 p-4 sm:p-5 text-sm text-muted-foreground">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
              <Bell className="h-5 w-5" aria-hidden="true" />
            </div>
            <p>{METINLER.anaSayfa.hatirlatmalarBos}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {dikkatListesi.map(({ hatirlatma, durum }) => (
            <HatirlatmaKarti
              key={hatirlatma.id}
              hatirlatma={hatirlatma}
              durum={durum}
              arac={aracHaritasi.get(hatirlatma.arac_id)}
              aracAdiGoster={araclar.length > 1}
              onTamamlandiDegistir={(h) => {
                void hatirlatmaTamamlandiDegistir(h.id, !h.tamamlandi);
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export interface OzetMetriklerBolumuProps {
  yakitKayitlari: YakitKaydi[];
  masraflar: Masraf[];
}

/**
 * Ana Sayfa'da bu ayın harcamasını ve yakıt tüketim özetini (genel ortalama + son dolum aralığı) gösteren bölüm.
 * Ne yapar: Aktif araç için bu ay masraf toplamını, genel ortalama tüketimi, son dolum tüketimini ve km başı maliyeti sunar.
 * Neye bağlı: src/calc/tuketimHesaplari.ts, src/calc/raporHesaplari.ts ve src/calc/bicimlendir.ts fonksiyonlarına.
 * Nasıl çalışır: Yetersiz veri veya hatalı km durumunda yanıltıcı sayı üretmez, nedenini açıkça yazar.
 */
export function OzetMetriklerBolumu({
  yakitKayitlari,
  masraflar,
}: OzetMetriklerBolumuProps): React.ReactElement {
  const buAyMasraf = React.useMemo(
    () => buAyinMasrafToplami(masraflar),
    [masraflar],
  );
  const buAyYakit = React.useMemo(
    () => buAyinYakitToplami(yakitKayitlari),
    [yakitKayitlari],
  );
  const tuketim = React.useMemo(
    () => yakitTuketimiHesapla(yakitKayitlari),
    [yakitKayitlari],
  );

  return (
    <section
      aria-label="Aylık harcama ve yakıt tüketimi özeti"
      className="grid grid-cols-1 gap-4 lg:grid-cols-2"
    >
      <Card>
        <CardContent className="p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Ikon ad="wrench" className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-foreground">
                {METINLER.anaSayfa.buAyHarcamaBaslik}
              </h2>
              <p className="text-xs text-muted-foreground">
                {METINLER.anaSayfa.buAyMasrafAlt}
              </p>
            </div>
          </div>

          <p className="text-2xl font-bold tracking-tight text-foreground">
            {tlBicimlendir(buAyMasraf)}
          </p>

          <p className="text-xs text-muted-foreground">
            Bu ayki yakıt alımları (ayrı takip):{' '}
            <span className="font-semibold text-foreground">
              {tlBicimlendir(buAyYakit)}
            </span>
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Ikon ad="fuel" className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <h2 className="text-sm font-semibold text-foreground">
                  {METINLER.anaSayfa.tuketimBaslik}
                </h2>
                <BilgiIpucu
                  baslik="Tam Depo Tüketim Hesabı"
                  metin={METINLER.ipuclari.tuketimHesap}
                  etiket="Yakıt tüketimi hesaplama yöntemi hakkında bilgi"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                İki tam dolum aralığı üzerinden
              </p>
            </div>
          </div>

          {!tuketim.gecerli ||
          tuketim.genelOrtalamaTuketim === null ||
          tuketim.genelKmBasiMaliyet === null ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-secondary/50 p-3.5 text-xs text-muted-foreground leading-relaxed">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <p>{tuketim.nedenMesaji}</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl bg-secondary/60 px-3.5 py-3 min-w-0">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    {METINLER.anaSayfa.genelOrtalamaEtiket}
                  </p>
                  <p className="mt-1 truncate text-base font-bold text-foreground">
                    {tuketimBicimlendir(tuketim.genelOrtalamaTuketim)}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {kmBasiMaliyetBicimlendir(tuketim.genelKmBasiMaliyet)}
                  </p>
                </div>

                {tuketim.sonAralik && (
                  <div className="rounded-xl bg-secondary/60 px-3.5 py-3 min-w-0">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      {METINLER.anaSayfa.sonDolumEtiket} (
                      {tarihBicimlendir(tuketim.sonAralik.bitisTarih)})
                    </p>
                    <p className="mt-1 truncate text-base font-bold text-foreground">
                      {tuketimBicimlendir(tuketim.sonAralik.tuketim100Km)}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {kmBasiMaliyetBicimlendir(
                        tuketim.sonAralik.kmBasiMaliyet,
                      )}
                    </p>
                  </div>
                )}
              </div>

              {tuketim.uyarilar.length > 0 && (
                <p className="rounded-xl border border-amber-500/40 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                  {tuketim.uyarilar[0]}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

export interface SonKayitlarBolumuProps {
  yakitKayitlari: YakitKaydi[];
  masraflar: Masraf[];
  onYakitEkle: () => void;
}

/**
 * Ana Sayfa'nın alt bölümünde aktif aracın en son yakıt ve masraf kayıtlarını gösteren bileşen.
 * Ne yapar: En son 5 kaydı kronolojik sırayla sunar ve Kayıtlar sayfasına hızlı geçiş bağlantısı verir.
 * Neye bağlı: birlesikKayitlariOlustur, YakitKayitKarti, MasrafKayitKarti ve BosDurum bileşenlerine.
 * Nasıl çalışır: Kayıt yoksa doğrudan yakıt kaydı eklemeye yönlendiren boş durum gösterir.
 */
export function SonKayitlarBolumu({
  yakitKayitlari,
  masraflar,
  onYakitEkle,
}: SonKayitlarBolumuProps): React.ReactElement {
  const sonKayitlar = React.useMemo(
    () => birlesikKayitlariOlustur(yakitKayitlari, masraflar, 5),
    [yakitKayitlari, masraflar],
  );

  return (
    <section aria-labelledby="son-kayitlar-baslik" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="son-kayitlar-baslik"
          className="text-lg font-semibold tracking-tight text-foreground"
        >
          {METINLER.anaSayfa.sonKayitlarBaslik}
        </h2>
        <Button asChild variant="ghost" size="sm">
          <Link to={ROTALAR.kayitlar}>
            <span>{METINLER.anaSayfa.tumKayitlariGor}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>

      {sonKayitlar.length === 0 ? (
        <BosDurum
          ikon="file"
          baslik={METINLER.anaSayfa.sonKayitlarBosBaslik}
          aciklama={METINLER.anaSayfa.sonKayitlarBosAciklama}
          aksiyonMetni={METINLER.anaSayfa.yakitEkleDugme}
          onAksiyon={onYakitEkle}
        />
      ) : (
        <div className="space-y-3">
          {sonKayitlar.map((oge) =>
            oge.tur === 'yakit' ? (
              <YakitKayitKarti
                key={`son-yakit-${oge.id}`}
                kayit={oge.kayit}
              />
            ) : (
              <MasrafKayitKarti
                key={`son-masraf-${oge.id}`}
                kayit={oge.kayit}
              />
            ),
          )}
        </div>
      )}
    </section>
  );
}
