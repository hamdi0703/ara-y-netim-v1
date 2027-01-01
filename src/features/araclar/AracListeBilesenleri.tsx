import * as React from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronRight,
  Fuel,
  Gauge,
  Pencil,
  ShieldCheck,
  Star,
  Trash2,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { tlBicimlendir, tuketimBicimlendir } from '@/calc/bicimlendir';
import {
  aracTamAdiOlustur,
  kmBicimlendir,
  toplamBagliKayitSayisi,
} from '@/calc/genelHesaplar';
import {
  BosDurum,
  HataDurumu,
  YuklemeDurumu,
} from '@/components/common/DurumVeBaslik';
import { OnayPenceresi } from '@/components/common/FormVeOnay';
import { TrPlakaRozeti } from '@/components/common/TrPlakaRozeti';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Badge, cn } from '@/components/ui/TemelOge';
import { useToast } from '@/components/ui/ToastSistemi';
import { METINLER } from '@/core/metinler';
import {
  aracDetayYolu,
  aracRengiBilgisiGetir,
  kasaTipiEtiketiGetir,
  yakitTuruEtiketiGetir,
} from '@/core/sabitler';
import type {
  Arac,
  AracBagliSayilar,
  EkspertizOzeti,
  GarajGorunumModu,
} from '@/core/tipler';
import { aracBagliKayitSayilariniGetir, aracSil } from '@/data/araclarRepo';
import { AracKapakGorseli } from '@/features/araclar/KasaTipiGorseli';

export interface AracKartOzetVerisi {
  ekspertizOzeti: EkspertizOzeti;
  ortalamaTuketim: number | null;
  buAyHarcama: number;
  dikkatHatirlatmaSayisi: number;
}

export interface AracKartiProps {
  arac: Arac;
  seciliMi: boolean;
  ozet?: AracKartOzetVerisi;
  onSeciliYap: (aracId: number) => void;
  onDuzenle: (arac: Arac) => void;
  onSil: (arac: Arac) => void;
}

/**
 * Bir aracın ekspertiz özetine göre renkli ve ikonlu mini sağlık rozeti üretir.
 * Ne yapar: Garaj kartı ve liste görünümünde kaporta kondisyonunu tek bakışta okunur kılar.
 * Neye bağlı: EkspertizOzeti nesnesine ve Badge bileşenine.
 * Nasıl çalışır: Tam orijinalse yeşil, yalnızca boyalı/lokal ise sarı/mavi, değişen varsa kırmızı rozet verir.
 */
function MiniEkspertizRozeti({
  ozet,
}: {
  ozet?: EkspertizOzeti;
}): React.ReactElement {
  if (!ozet) {
    return (
      <Badge variant="success">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Tam Orijinal</span>
      </Badge>
    );
  }

  const boyaliToplam = ozet.lokalBoyaliSayisi + ozet.boyaliSayisi;
  const islemliToplam = boyaliToplam + ozet.degisenSayisi + ozet.sokTakSayisi;

  if (islemliToplam === 0) {
    return (
      <Badge variant="success">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Tam Orijinal</span>
      </Badge>
    );
  }

  const parcalar: string[] = [];
  if (boyaliToplam > 0) parcalar.push(`${boyaliToplam} Boyalı`);
  if (ozet.degisenSayisi > 0) parcalar.push(`${ozet.degisenSayisi} Değişen`);
  if (ozet.sokTakSayisi > 0) parcalar.push(`${ozet.sokTakSayisi} Sök-Tak`);

  const varyant = ozet.degisenSayisi > 0 ? 'danger' : 'warning';

  return (
    <Badge variant={varyant}>
      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{parcalar.join(' · ')}</span>
    </Badge>
  );
}

/**
 * Garajım listesinde tek bir aracı fotoğraf/kasa görseli, TR plaka, ekspertiz ve canlı metriklerle sergileyen modern kart.
 * Ne yapar: Aracın tüm temel kimliğini ve sağlık/harcama durumunu özetler; detaya git, varsayılan yap, düzenle ve sil sunar.
 * Neye bağlı: AracKapakGorseli, TrPlakaRozeti, MiniEkspertizRozeti ve react-router-dom (Link) bileşenlerine.
 * Nasıl çalışır: 360 px genişlikte taşma yapmayan esnek düzen ve en az 44 px düğmelerle çalışır.
 */
export function AracKarti({
  arac,
  seciliMi,
  ozet,
  onSeciliYap,
  onDuzenle,
  onSil,
}: AracKartiProps): React.ReactElement {
  const tamAd = aracTamAdiOlustur(arac);
  const renkBilgisi = aracRengiBilgisiGetir(arac.renk);

  return (
    <Card
      className={cn(
        'group flex flex-col justify-between overflow-hidden transition-all duration-200 hover:yukseltilmis-golge',
        seciliMi && 'border-primary/50 ring-2 ring-primary/15',
      )}
    >
      <Link
        to={aracDetayYolu(arac.id)}
        onClick={() => onSeciliYap(arac.id)}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {/* Kapak Görseli (Fotoğraf veya Kasa Tipi İllüstrasyonu) */}
        <AracKapakGorseli
          fotograf={arac.fotograf}
          kasaTipi={arac.kasa_tipi}
          renk={arac.renk}
          aracAdi={tamAd}
          ustKatman={
            <>
              <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                {seciliMi && (
                  <Badge
                    variant="default"
                    className="bg-primary text-primary-foreground shadow-xs"
                  >
                    <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span>{METINLER.garajim.seciliRozet}</span>
                  </Badge>
                )}
              </div>
              <div className="absolute right-3 top-3">
                <Badge
                  variant="outline"
                  className="bg-card/90 backdrop-blur-xs shadow-2xs"
                >
                  <Fuel className="h-3 w-3 text-primary" aria-hidden="true" />
                  <span>{yakitTuruEtiketiGetir(arac.yakit_turu)}</span>
                </Badge>
              </div>
            </>
          }
        />

        <CardContent className="p-4 sm:p-5 space-y-4">
          {/* Başlık + Yıl + Plaka */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="truncate text-base font-bold text-foreground group-hover:text-primary transition-colors">
                  {tamAd}
                </h2>
                <span className="shrink-0 rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                  {arac.yil}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <TrPlakaRozeti plaka={arac.plaka} boyut="sm" />
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  {renkBilgisi && (
                    <span
                      className={cn(
                        'h-2.5 w-2.5 rounded-full shrink-0',
                        renkBilgisi.kenarlikGerekli && 'border border-slate-400',
                      )}
                      style={{ backgroundColor: renkBilgisi.hex }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{kasaTipiEtiketiGetir(arac.kasa_tipi)}</span>
                </span>
              </div>
            </div>

            <ChevronRight
              className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </div>

          {/* Mini Ekspertiz ve Hatırlatma Rozetleri */}
          <div className="flex flex-wrap items-center gap-2">
            <MiniEkspertizRozeti ozet={ozet?.ekspertizOzeti} />
            {ozet && ozet.dikkatHatirlatmaSayisi > 0 ? (
              <Badge variant="danger">
                <Bell className="h-3 w-3" aria-hidden="true" />
                <span>{ozet.dikkatHatirlatmaSayisi} Hatırlatma</span>
              </Badge>
            ) : (
              <Badge variant="muted">
                <CheckCircle2 className="h-3 w-3 text-success" aria-hidden="true" />
                <span>Hatırlatma Yok</span>
              </Badge>
            )}
          </div>

          {/* Canlı Alt Metrik Şeridi */}
          <div className="grid grid-cols-3 gap-2 rounded-xl border border-border/70 bg-secondary/35 p-2.5">
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
                <Gauge className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">Kilometre</span>
              </p>
              <p className="mt-0.5 truncate text-xs font-bold text-foreground">
                {kmBicimlendir(arac.guncel_km)}
              </p>
            </div>

            <div className="min-w-0 border-l border-border/70 pl-2">
              <p className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
                <Fuel className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">Tüketim</span>
              </p>
              <p className="mt-0.5 truncate text-xs font-bold text-foreground">
                {ozet?.ortalamaTuketim !== null &&
                ozet?.ortalamaTuketim !== undefined
                  ? tuketimBicimlendir(ozet.ortalamaTuketim).replace(
                      ' L/100 km',
                      ' L',
                    )
                  : '—'}
              </p>
            </div>

            <div className="min-w-0 border-l border-border/70 pl-2">
              <p className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
                <Wallet className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">Bu Ay</span>
              </p>
              <p className="mt-0.5 truncate text-xs font-bold text-foreground">
                {ozet ? tlBicimlendir(ozet.buAyHarcama) : '0,00 TL'}
              </p>
            </div>
          </div>
        </CardContent>
      </Link>

      <CardFooter className="border-t border-border/70 bg-secondary/20 px-4 py-2.5 justify-between gap-2">
        <Button
          variant={seciliMi ? 'soft' : 'ghost'}
          size="sm"
          onClick={() => onSeciliYap(arac.id)}
          aria-pressed={seciliMi}
          className="px-3 min-h-10 h-10"
        >
          <Star
            className={cn('h-4 w-4', seciliMi && 'fill-current')}
            aria-hidden="true"
          />
          <span>
            {seciliMi
              ? METINLER.garajim.seciliDurum
              : METINLER.garajim.seciliYap}
          </span>
        </Button>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            aria-label={`${tamAd} aracını düzenle`}
            title={METINLER.genel.duzenle}
            onClick={() => onDuzenle(arac)}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 text-destructive hover:bg-destructive/10 hover:text-destructive"
            aria-label={`${tamAd} aracını sil`}
            title={METINLER.genel.sil}
            onClick={() => onSil(arac)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

/**
 * Garajım sayfası için kompakt tablo/liste görünümü bileşeni.
 * Ne yapar: Tüm araçları tek bakışta karşılaştırılabilir satırlar halinde (mobilde yatay kaydırmalı) listeler.
 * Neye bağlı: TrPlakaRozeti, MiniEkspertizRozeti ve react-router-dom (Link) bileşenlerine.
 * Nasıl çalışır: Çok araçlı garajlarda hızlı tarama, varsayılan seçimi, düzenleme ve silme sunar.
 */
function AracKompaktListesi({
  araclar,
  aktifAracId,
  ozetHaritasi,
  onSeciliYap,
  onDuzenle,
  onSil,
}: {
  araclar: Arac[];
  aktifAracId: number | null;
  ozetHaritasi: Map<number, AracKartOzetVerisi>;
  onSeciliYap: (aracId: number) => void;
  onDuzenle: (arac: Arac) => void;
  onSil: (arac: Arac) => void;
}): React.ReactElement {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/45 text-xs font-semibold text-muted-foreground">
              <th className="px-4 py-3">Araç</th>
              <th className="px-3 py-3">Plaka</th>
              <th className="px-3 py-3">Yakıt / KM</th>
              <th className="px-3 py-3">Ekspertiz</th>
              <th className="px-3 py-3">Bu Ay</th>
              <th className="px-4 py-3 text-right">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {araclar.map((arac) => {
              const seciliMi = arac.id === aktifAracId;
              const tamAd = aracTamAdiOlustur(arac);
              const ozet = ozetHaritasi.get(arac.id);
              const renkBilgisi = aracRengiBilgisiGetir(arac.renk);

              return (
                <tr
                  key={arac.id}
                  className={cn(
                    'transition-colors hover:bg-secondary/35',
                    seciliMi && 'bg-accent/25',
                  )}
                >
                  <td className="px-4 py-3">
                    <Link
                      to={aracDetayYolu(arac.id)}
                      onClick={() => onSeciliYap(arac.id)}
                      className="group flex items-center gap-3 min-w-0"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-bold text-foreground group-hover:text-primary">
                            {tamAd}
                          </span>
                          {seciliMi && (
                            <Star
                              className="h-3.5 w-3.5 shrink-0 fill-primary text-primary"
                              aria-label="Varsayılan araç"
                            />
                          )}
                        </div>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <span>{arac.yil}</span>
                          <span>·</span>
                          <span>{kasaTipiEtiketiGetir(arac.kasa_tipi)}</span>
                          {renkBilgisi && (
                            <>
                              <span>·</span>
                              <span
                                className={cn(
                                  'inline-block h-2.5 w-2.5 rounded-full',
                                  renkBilgisi.kenarlikGerekli &&
                                    'border border-slate-400',
                                )}
                                style={{ backgroundColor: renkBilgisi.hex }}
                                aria-hidden="true"
                              />
                              <span>{renkBilgisi.etiket}</span>
                            </>
                          )}
                        </p>
                      </div>
                    </Link>
                  </td>

                  <td className="px-3 py-3">
                    <TrPlakaRozeti plaka={arac.plaka} boyut="sm" />
                  </td>

                  <td className="px-3 py-3">
                    <p className="text-xs font-semibold text-foreground">
                      {kmBicimlendir(arac.guncel_km)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {yakitTuruEtiketiGetir(arac.yakit_turu)}
                    </p>
                  </td>

                  <td className="px-3 py-3">
                    <MiniEkspertizRozeti ozet={ozet?.ekspertizOzeti} />
                  </td>

                  <td className="px-3 py-3 text-xs font-semibold text-foreground whitespace-nowrap">
                    {ozet ? tlBicimlendir(ozet.buAyHarcama) : '0,00 TL'}
                  </td>

                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Button
                        variant={seciliMi ? 'soft' : 'ghost'}
                        size="icon"
                        className="h-9 w-9"
                        aria-label={`${tamAd} varsayılan yap`}
                        title={
                          seciliMi
                            ? METINLER.garajim.seciliDurum
                            : METINLER.garajim.seciliYap
                        }
                        onClick={() => onSeciliYap(arac.id)}
                      >
                        <Star
                          className={cn('h-4 w-4', seciliMi && 'fill-current')}
                          aria-hidden="true"
                        />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9"
                        aria-label={`${tamAd} aracını düzenle`}
                        title={METINLER.genel.duzenle}
                        onClick={() => onDuzenle(arac)}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        aria-label={`${tamAd} aracını sil`}
                        title={METINLER.genel.sil}
                        onClick={() => onSil(arac)}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export interface AracListesiProps {
  araclar: Arac[];
  tumAracSayisi?: number;
  aktifAracId: number | null;
  gorunumModu?: GarajGorunumModu;
  ozetHaritasi?: Map<number, AracKartOzetVerisi>;
  yukleniyor: boolean;
  hata: string | null;
  onYenile: () => void;
  onYeniAracAc: () => void;
  onFiltreTemizle?: () => void;
  onSeciliYap: (aracId: number) => void;
  onDuzenle: (arac: Arac) => void;
  onSil: (arac: Arac) => void;
}

/**
 * Garajım sayfasındaki araç listesi bölümü (yükleme, hata, boş, filtre boş ve kart/liste görünümleri).
 * Ne yapar: Duruma göre iskelet yükleme, hata kartı, boş durum, ızgara kartları veya kompakt liste render eder.
 * Neye bağlı: AracKarti, AracKompaktListesi, BosDurum, YuklemeDurumu ve HataDurumu bileşenlerine.
 * Nasıl çalışır: Varsayılan kart görünümünde 1/2/3 sütunlu duyarlı grid, liste modunda kompakt tablo sunar.
 */
export function AracListesi({
  araclar,
  tumAracSayisi,
  aktifAracId,
  gorunumModu = 'kart',
  ozetHaritasi = new Map(),
  yukleniyor,
  hata,
  onYenile,
  onYeniAracAc,
  onFiltreTemizle,
  onSeciliYap,
  onDuzenle,
  onSil,
}: AracListesiProps): React.ReactElement {
  if (yukleniyor) {
    return <YuklemeDurumu kartSayisi={3} />;
  }

  if (hata) {
    return <HataDurumu mesaj={hata} onTekrarDene={onYenile} />;
  }

  const toplamSayi = tumAracSayisi ?? araclar.length;

  if (toplamSayi === 0) {
    return (
      <BosDurum
        ikon="car"
        baslik={METINLER.garajim.bosBaslik}
        aciklama={METINLER.garajim.bosAciklama}
        aksiyonMetni={METINLER.garajim.bosDugme}
        onAksiyon={onYeniAracAc}
      />
    );
  }

  if (araclar.length === 0) {
    return (
      <BosDurum
        ikon="car"
        baslik={METINLER.garajim.filtreBosBaslik}
        aciklama={METINLER.garajim.filtreBosAciklama}
        aksiyonMetni={
          onFiltreTemizle ? METINLER.garajim.filtreTemizle : undefined
        }
        onAksiyon={onFiltreTemizle}
      />
    );
  }

  if (gorunumModu === 'liste') {
    return (
      <section aria-label="Kayıtlı araçlar listesi">
        <AracKompaktListesi
          araclar={araclar}
          aktifAracId={aktifAracId}
          ozetHaritasi={ozetHaritasi}
          onSeciliYap={onSeciliYap}
          onDuzenle={onDuzenle}
          onSil={onSil}
        />
      </section>
    );
  }

  return (
    <section
      aria-label="Kayıtlı araçlar"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {araclar.map((arac) => (
        <AracKarti
          key={arac.id}
          arac={arac}
          seciliMi={arac.id === aktifAracId}
          ozet={ozetHaritasi.get(arac.id)}
          onSeciliYap={onSeciliYap}
          onDuzenle={onDuzenle}
          onSil={onSil}
        />
      ))}
    </section>
  );
}

export interface AracSilOnayProps {
  arac: Arac | null;
  onKapat: () => void;
  onSilindi?: (silinenAracId: number) => void;
}

/**
 * Bir aracı bağlı tüm kayıtlarıyla birlikte silmek için onay penceresi bileşeni.
 * Ne yapar: Araca ait yakıt, masraf, hatırlatma ve belge sayılarını gösterir; onaylanınca atomik silme yapar.
 * Neye bağlı: OnayPenceresi, src/data/araclarRepo.ts, useToast ve src/calc/genelHesaplar.ts fonksiyonlarına.
 * Nasıl çalışır: `arac` prop'u dolduğunda bağlı sayıları okur, onayda `aracSil` çağırıp Toast bildirir.
 */
export function AracSilOnay({
  arac,
  onKapat,
  onSilindi,
}: AracSilOnayProps): React.ReactElement {
  const toast = useToast();
  const [bagliSayilar, setBagliSayilar] =
    React.useState<AracBagliSayilar | null>(null);
  const [siliniyor, setSiliniyor] = React.useState(false);
  const [hataMesaji, setHataMesaji] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!arac) {
      setBagliSayilar(null);
      setHataMesaji(null);
      return;
    }

    let iptalEdildi = false;
    setHataMesaji(null);

    void aracBagliKayitSayilariniGetir(arac.id)
      .then((sayilar) => {
        if (!iptalEdildi) {
          setBagliSayilar(sayilar);
        }
      })
      .catch(() => {
        if (!iptalEdildi) {
          setBagliSayilar(null);
        }
      });

    return () => {
      iptalEdildi = true;
    };
  }, [arac]);

  const silmeyiOnayla = async (): Promise<void> => {
    if (!arac) {
      return;
    }
    setSiliniyor(true);
    setHataMesaji(null);
    try {
      const silinecekId = arac.id;
      await aracSil(silinecekId);
      toast.basari(METINLER.toast.aracSilindi);
      onKapat();
      onSilindi?.(silinecekId);
    } catch (hata) {
      setHataMesaji(
        hata instanceof Error ? hata.message : METINLER.genel.beklenmeyenHata,
      );
    } finally {
      setSiliniyor(false);
    }
  };

  const aracAdi = arac ? aracTamAdiOlustur(arac) : '';
  const toplamBagli = bagliSayilar ? toplamBagliKayitSayisi(bagliSayilar) : 0;

  return (
    <OnayPenceresi
      acik={Boolean(arac)}
      onAcikDegis={(acik) => {
        if (!acik && !siliniyor) {
          onKapat();
        }
      }}
      baslik={
        aracAdi
          ? `"${aracAdi}" aracını silmek istiyor musunuz?`
          : METINLER.garajim.silmeBaslik
      }
      aciklama={METINLER.garajim.silmeUyariGenel}
      onayMetni={METINLER.garajim.silmeOnayDugme}
      yukleniyor={siliniyor}
      yukleniyorMetni={METINLER.garajim.siliniyor}
      tehlikeli
      onOnayla={silmeyiOnayla}
    >
      {bagliSayilar && (
        <div className="rounded-xl border border-border bg-secondary/60 p-3.5 text-xs text-foreground space-y-1.5">
          <p className="font-semibold">
            {toplamBagli > 0
              ? `Bu araçla birlikte silinecek toplam ${toplamBagli} bağlı kayıt:`
              : 'Bu araca bağlı ek yakıt, masraf, hatırlatma veya belge kaydı bulunmuyor.'}
          </p>
          {toplamBagli > 0 && (
            <ul className="grid grid-cols-2 gap-1.5 text-muted-foreground">
              <li>Yakıt kaydı: {bagliSayilar.yakitSayisi}</li>
              <li>Masraf: {bagliSayilar.masrafSayisi}</li>
              <li>Hatırlatma: {bagliSayilar.hatirlatmaSayisi}</li>
              <li>Belge: {bagliSayilar.belgeSayisi}</li>
            </ul>
          )}
        </div>
      )}

      {hataMesaji && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {hataMesaji}
        </p>
      )}
    </OnayPenceresi>
  );
}
