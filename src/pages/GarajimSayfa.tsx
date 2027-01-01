import * as React from 'react';
import {
  Bell,
  Car,
  Gauge,
  LayoutGrid,
  List,
  Plus,
  Search,
  Wallet,
  X,
} from 'lucide-react';
import { tlBicimlendir } from '@/calc/bicimlendir';
import {
  ekspertizOzetiHesapla,
  garajOzetIstatistikleriHesapla,
  kmBicimlendir,
} from '@/calc/genelHesaplar';
import { dikkatGerektirenHatirlatmalariGetir } from '@/calc/hatirlatmaHesaplari';
import { buAyinMasrafToplami, buAyinYakitToplami } from '@/calc/raporHesaplari';
import { yakitTuketimiHesapla } from '@/calc/tuketimHesaplari';
import { SayfaBaslik } from '@/components/common/DurumVeBaslik';
import { KpiKarti } from '@/components/common/KpiKarti';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { Input, cn } from '@/components/ui/TemelOge';
import { METINLER } from '@/core/metinler';
import { ARAC_KASA_TIPLERI, YAKIT_TURLERI } from '@/core/sabitler';
import type {
  Arac,
  AracKasaTipi,
  EkspertizKaydi,
  GarajGorunumModu,
  Hatirlatma,
  Masraf,
  YakitKaydi,
  YakitTuru,
} from '@/core/tipler';
import {
  useHatirlatmalar,
  useMasraflar,
  useYakitKayitlari,
} from '@/data/altKayitlarRepo';
import { useTumEkspertizler } from '@/data/aracEkRepo';
import {
  garajGorunumModuKaydet,
  garajGorunumModuOku,
} from '@/data/tercihler';
import { useAktifArac } from '@/features/araclar/AktifAracSaglayici';
import { AracFormDialog } from '@/features/araclar/AracFormDialog';
import {
  AracListesi,
  AracSilOnay,
  type AracKartOzetVerisi,
} from '@/features/araclar/AracListeBilesenleri';

type GarajSiralama = 'varsayilan' | 'yeni' | 'km_azalan' | 'km_artan' | 'yil_yeni';

/**
 * Tüm araçların modern dashboard görünümünde listelendiği ve yönetildiği Garajım sayfası.
 * Ne yapar: Üstte Garaj KPI şeridi, arama/yakıt/kasa/sıralama filtreleri, Kart/Liste görünüm geçişi ve araç yönetim akışlarını sunar.
 * Neye bağlı: useAktifArac, toplu veri hook'ları (yakıt, masraf, hatırlatma, ekspertiz) ve AracListesi bileşenlerine.
 * Nasıl çalışır: Alt kayıtları sayfa düzeyinde toplu okuyup `Map` ile kartlara aktarır; N+1 sorgu oluşturmaz.
 */
export function GarajimSayfa(): React.ReactElement {
  const { araclar, aktifAracId, yukleniyor, hata, aktifAracSec, yenile } =
    useAktifArac();

  const { veri: tumYakitlar } = useYakitKayitlari();
  const { veri: tumMasraflar } = useMasraflar();
  const { veri: tumHatirlatmalar } = useHatirlatmalar();
  const { veri: tumEkspertizler } = useTumEkspertizler();

  const [arama, setArama] = React.useState('');
  const [yakitFiltre, setYakitFiltre] = React.useState<'tumu' | YakitTuru>('tumu');
  const [kasaFiltre, setKasaFiltre] = React.useState<'tumu' | AracKasaTipi>('tumu');
  const [siralama, setSiralama] = React.useState<GarajSiralama>('varsayilan');
  const [gorunumModu, setGorunumModu] = React.useState<GarajGorunumModu>(() =>
    garajGorunumModuOku(),
  );

  const [formAcik, setFormAcik] = React.useState(false);
  const [duzenlenecekArac, setDuzenlenecekArac] = React.useState<Arac | null>(
    null,
  );
  const [silinecekArac, setSilinecekArac] = React.useState<Arac | null>(null);

  const gorunumDegistir = (mod: GarajGorunumModu): void => {
    setGorunumModu(mod);
    garajGorunumModuKaydet(mod);
  };

  const garajKpi = React.useMemo(
    () =>
      garajOzetIstatistikleriHesapla(
        araclar,
        tumYakitlar,
        tumMasraflar,
        tumHatirlatmalar,
      ),
    [araclar, tumYakitlar, tumMasraflar, tumHatirlatmalar],
  );

  const ozetHaritasi = React.useMemo(() => {
    const yakitByArac = new Map<number, YakitKaydi[]>();
    for (const k of tumYakitlar) {
      const liste = yakitByArac.get(k.arac_id) ?? [];
      liste.push(k);
      yakitByArac.set(k.arac_id, liste);
    }

    const masrafByArac = new Map<number, Masraf[]>();
    for (const m of tumMasraflar) {
      const liste = masrafByArac.get(m.arac_id) ?? [];
      liste.push(m);
      masrafByArac.set(m.arac_id, liste);
    }

    const hatirlatmaByArac = new Map<number, Hatirlatma[]>();
    for (const h of tumHatirlatmalar) {
      const liste = hatirlatmaByArac.get(h.arac_id) ?? [];
      liste.push(h);
      hatirlatmaByArac.set(h.arac_id, liste);
    }

    const ekspertizByArac = new Map<number, EkspertizKaydi[]>();
    for (const e of tumEkspertizler) {
      const liste = ekspertizByArac.get(e.arac_id) ?? [];
      liste.push(e);
      ekspertizByArac.set(e.arac_id, liste);
    }

    const sonuc = new Map<number, AracKartOzetVerisi>();
    for (const arac of araclar) {
      const aracYakit = yakitByArac.get(arac.id) ?? [];
      const aracMasraf = masrafByArac.get(arac.id) ?? [];
      const aracHatirlatma = hatirlatmaByArac.get(arac.id) ?? [];
      const aracEkspertiz = ekspertizByArac.get(arac.id) ?? [];

      const tuketim = yakitTuketimiHesapla(aracYakit);
      const dikkat = dikkatGerektirenHatirlatmalariGetir(
        aracHatirlatma,
        new Map([[arac.id, arac.guncel_km]]),
      );

      sonuc.set(arac.id, {
        ekspertizOzeti: ekspertizOzetiHesapla(aracEkspertiz),
        ortalamaTuketim: tuketim.gecerli ? tuketim.genelOrtalamaTuketim : null,
        buAyHarcama:
          buAyinMasrafToplami(aracMasraf) + buAyinYakitToplami(aracYakit),
        dikkatHatirlatmaSayisi: dikkat.length,
      });
    }
    return sonuc;
  }, [araclar, tumYakitlar, tumMasraflar, tumHatirlatmalar, tumEkspertizler]);

  const filtrelenmisAraclar = React.useMemo(() => {
    const temizArama = arama.trim().toLocaleLowerCase('tr-TR');

    const suzulmus = araclar.filter((arac) => {
      if (yakitFiltre !== 'tumu' && arac.yakit_turu !== yakitFiltre) {
        return false;
      }
      if (kasaFiltre !== 'tumu' && (arac.kasa_tipi ?? 'sedan') !== kasaFiltre) {
        return false;
      }
      if (temizArama) {
        const birlesik = `${arac.marka} ${arac.model} ${arac.plaka} ${arac.yil}`
          .toLocaleLowerCase('tr-TR');
        if (!birlesik.includes(temizArama)) {
          return false;
        }
      }
      return true;
    });

    return [...suzulmus].sort((a, b) => {
      if (siralama === 'varsayilan') {
        if (a.id === aktifAracId) return -1;
        if (b.id === aktifAracId) return 1;
        return b.id - a.id;
      }
      if (siralama === 'km_azalan') return b.guncel_km - a.guncel_km;
      if (siralama === 'km_artan') return a.guncel_km - b.guncel_km;
      if (siralama === 'yil_yeni') return b.yil - a.yil;
      return b.id - a.id;
    });
  }, [araclar, arama, yakitFiltre, kasaFiltre, siralama, aktifAracId]);

  const filtreAktifMi =
    arama.trim() !== '' || yakitFiltre !== 'tumu' || kasaFiltre !== 'tumu';

  const filtreleriTemizle = (): void => {
    setArama('');
    setYakitFiltre('tumu');
    setKasaFiltre('tumu');
  };

  const yeniAracAc = (): void => {
    setDuzenlenecekArac(null);
    setFormAcik(true);
  };

  const duzenleAc = (arac: Arac): void => {
    setDuzenlenecekArac(arac);
    setFormAcik(true);
  };

  return (
    <div className="space-y-6">
      <SayfaBaslik
        baslik={METINLER.garajim.baslik}
        altBaslik={
          araclar.length > 0
            ? `${araclar.length} araç kayıtlı. ${METINLER.garajim.altBaslik}`
            : METINLER.garajim.altBaslik
        }
        aksiyon={
          <Button onClick={yeniAracAc}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{METINLER.garajim.yeniAracDugme}</span>
          </Button>
        }
      />

      {/* Üst Garaj KPI Şeridi */}
      {araclar.length > 0 && (
        <section
          aria-label="Garaj özet istatistikleri"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <KpiKarti
            baslik="Kayıtlı Araç"
            deger={String(garajKpi.toplamArac)}
            altMetin="Garajınızda takip edilen"
            ton="primary"
            ikon={<Car className="h-5 w-5" />}
          />
          <KpiKarti
            baslik="Toplam Filo KM"
            deger={kmBicimlendir(garajKpi.toplamKm)}
            altMetin="Tüm araçların güncel toplamı"
            ton="info"
            ikon={<Gauge className="h-5 w-5" />}
          />
          <KpiKarti
            baslik="Bu Ay Harcama"
            deger={tlBicimlendir(garajKpi.buAyToplamHarcama)}
            altMetin="Yakıt + masraf toplamı"
            ton="success"
            ipucuMetni={METINLER.ipuclari.garajHarcama}
            ikon={<Wallet className="h-5 w-5" />}
          />
          <KpiKarti
            baslik="Dikkat Hatırlatma"
            deger={String(garajKpi.dikkatHatirlatmaSayisi)}
            altMetin={
              garajKpi.dikkatHatirlatmaSayisi > 0
                ? 'Yaklaşan veya geciken var'
                : 'Tüm tarihler güncel'
            }
            ton={garajKpi.dikkatHatirlatmaSayisi > 0 ? 'warning' : 'success'}
            ikon={<Bell className="h-5 w-5" />}
          />
        </section>
      )}

      {/* Arama, Filtre, Sıralama ve Görünüm Geçiş Çubuğu */}
      {araclar.length > 0 && (
        <Card>
          <CardContent className="p-3.5 sm:p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  value={arama}
                  onChange={(e) => setArama(e.target.value)}
                  placeholder={METINLER.garajim.aramaYerTutucu}
                  aria-label="Araçlarda ara"
                  className="pl-10 pr-9 min-h-10 h-10"
                />
                {arama && (
                  <button
                    type="button"
                    onClick={() => setArama('')}
                    aria-label="Aramayı temizle"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="w-full xs:w-auto sm:w-36">
                  <Select
                    value={yakitFiltre}
                    onValueChange={(deger) =>
                      setYakitFiltre(deger as 'tumu' | YakitTuru)
                    }
                  >
                    <SelectTrigger
                      aria-label="Yakıt türü filtresi"
                      className="min-h-10 h-10 text-xs"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tumu">
                        {METINLER.garajim.tumYakitlar}
                      </SelectItem>
                      {YAKIT_TURLERI.map((tur) => (
                        <SelectItem key={tur.deger} value={tur.deger}>
                          {tur.etiket}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="w-full xs:w-auto sm:w-36">
                  <Select
                    value={kasaFiltre}
                    onValueChange={(deger) =>
                      setKasaFiltre(deger as 'tumu' | AracKasaTipi)
                    }
                  >
                    <SelectTrigger
                      aria-label="Kasa tipi filtresi"
                      className="min-h-10 h-10 text-xs"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tumu">
                        {METINLER.garajim.tumKasalar}
                      </SelectItem>
                      {ARAC_KASA_TIPLERI.map((kasa) => (
                        <SelectItem key={kasa.deger} value={kasa.deger}>
                          {kasa.etiket}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="w-full xs:w-auto sm:w-40">
                  <Select
                    value={siralama}
                    onValueChange={(deger) =>
                      setSiralama(deger as GarajSiralama)
                    }
                  >
                    <SelectTrigger
                      aria-label="Araç sıralaması"
                      className="min-h-10 h-10 text-xs"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="varsayilan">Aktif Araç Önce</SelectItem>
                      <SelectItem value="yeni">En Son Eklenen</SelectItem>
                      <SelectItem value="yil_yeni">En Yeni Model</SelectItem>
                      <SelectItem value="km_artan">En Düşük KM</SelectItem>
                      <SelectItem value="km_azalan">En Yüksek KM</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Kart / Liste Görünüm Geçişi (Varsayılan: Kart) */}
                <div
                  role="group"
                  aria-label="Garaj görünüm modu"
                  className="inline-flex rounded-xl border border-border bg-secondary/50 p-0.5"
                >
                  <button
                    type="button"
                    aria-pressed={gorunumModu === 'kart'}
                    aria-label={METINLER.garajim.gorunumKart}
                    title={METINLER.garajim.gorunumKart}
                    onClick={() => gorunumDegistir('kart')}
                    className={cn(
                      'inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer',
                      gorunumModu === 'kart'
                        ? 'bg-card text-primary shadow-2xs'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-pressed={gorunumModu === 'liste'}
                    aria-label={METINLER.garajim.gorunumListe}
                    title={METINLER.garajim.gorunumListe}
                    onClick={() => gorunumDegistir('liste')}
                    className={cn(
                      'inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer',
                      gorunumModu === 'liste'
                        ? 'bg-card text-primary shadow-2xs'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <List className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {filtreAktifMi && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={filtreleriTemizle}
                    className="min-h-10 h-10 text-xs"
                  >
                    Temizle
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <AracListesi
        araclar={filtrelenmisAraclar}
        tumAracSayisi={araclar.length}
        aktifAracId={aktifAracId}
        gorunumModu={gorunumModu}
        ozetHaritasi={ozetHaritasi}
        yukleniyor={yukleniyor}
        hata={hata}
        onYenile={yenile}
        onYeniAracAc={yeniAracAc}
        onFiltreTemizle={filtreAktifMi ? filtreleriTemizle : undefined}
        onSeciliYap={aktifAracSec}
        onDuzenle={duzenleAc}
        onSil={(arac) => setSilinecekArac(arac)}
      />

      <AracFormDialog
        acik={formAcik}
        onAcikDegis={(acik) => {
          setFormAcik(acik);
          if (!acik) {
            setDuzenlenecekArac(null);
          }
        }}
        duzenlenecekArac={duzenlenecekArac}
        onBasarili={(aracId) => {
          if (!duzenlenecekArac) {
            aktifAracSec(aracId);
          }
        }}
      />

      <AracSilOnay
        arac={silinecekArac}
        onKapat={() => setSilinecekArac(null)}
      />
    </div>
  );
}
