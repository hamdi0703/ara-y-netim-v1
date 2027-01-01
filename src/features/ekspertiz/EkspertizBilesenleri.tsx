import * as React from 'react';
import {
  Activity,
  Car,
  Cog,
  Gauge,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  ekspertizHaritasiOlustur,
  ekspertizMikronYorumla,
  ekspertizOzetiHesapla,
} from '@/calc/genelHesaplar';
import { tlBicimlendir } from '@/calc/bicimlendir';
import { HataDurumu, YuklemeDurumu } from '@/components/common/DurumVeBaslik';
import { KpiKarti } from '@/components/common/KpiKarti';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, cn } from '@/components/ui/TemelOge';
import { useToast } from '@/components/ui/ToastSistemi';
import { METINLER } from '@/core/metinler';
import { EKSPERTIZ_DURUMLARI } from '@/core/sabitler';
import type {
  EkspertizDurumu,
  EkspertizKaydi,
  EkspertizKontrolDurumu,
  EkspertizParcaKodu,
} from '@/core/tipler';
import {
  ekspertizKontrolKalemiKaydet,
  ekspertizParcaDurumuKaydet,
  ekspertizRaporUstBilgiKaydet,
  useEkspertiz,
  useEkspertizRaporu,
} from '@/data/aracEkRepo';
import { EkspertizKontrolListesi } from '@/features/ekspertiz/EkspertizKontrolListesi';
import { EkspertizParcaDuzenleyici } from '@/features/ekspertiz/EkspertizParcaDuzenleyici';
import { EkspertizRaporUstBilgi } from '@/features/ekspertiz/EkspertizRaporUstBilgi';
import { EkspertizSvgArac } from '@/features/ekspertiz/EkspertizSvgArac';
import { useTema } from '@/features/tema/TemaSaglayici';

export { EkspertizSvgArac } from '@/features/ekspertiz/EkspertizSvgArac';

export interface EkspertizBolumuProps {
  aracId: number;
  aracGuncelKm?: number;
}

type EkspertizAltSekme =
  | 'kaporta'
  | 'motor_mekanik'
  | 'sasi_podye_direk'
  | 'alt_takim_elektronik';

/**
 * Bir aracın tam kapsamlı ekspertizini (KPI, 13 parçalı gerçekçi SVG şeması, mikron, Tramer ve uzman kontrol sekmeleri) yöneten ana bölüm.
 * Ne yapar: Kaporta/boya, Motor/Mekanik, Şasi/Podye/Direkler (marşpiyel dahil) ve Alt Takım/Elektronik verilerini tek merkezde sunar.
 * Neye bağlı: useEkspertiz, useEkspertizRaporu, EkspertizSvgArac, EkspertizParcaDuzenleyici, EkspertizRaporUstBilgi ve EkspertizKontrolListesi bileşenlerine.
 * Nasıl çalışır: Her kayıt değişiminde Dexie v3'e yazar, kondisyon puanını canlı hesaplar ve Toast geri bildirimi gösterir.
 */
export function EkspertizBolumu({
  aracId,
  aracGuncelKm = 0,
}: EkspertizBolumuProps): React.ReactElement {
  const { etkinTema } = useTema();
  const toast = useToast();
  const [yenilemeAnahtari, setYenilemeAnahtari] = React.useState(0);
  const [altSekme, setAltSekme] = React.useState<EkspertizAltSekme>('kaporta');
  const [seciliParca, setSeciliParca] =
    React.useState<EkspertizParcaKodu>('kaput');

  const {
    veri: kayitlar,
    yukleniyor: parcalarYukleniyor,
    hata: parcalarHata,
  } = useEkspertiz(aracId, yenilemeAnahtari);
  const {
    veri: rapor,
    yukleniyor: raporYukleniyor,
    hata: raporHata,
  } = useEkspertizRaporu(aracId, yenilemeAnahtari);

  const parcaHaritasi = React.useMemo(
    () => ekspertizHaritasiOlustur(kayitlar),
    [kayitlar],
  );

  const parcaKayitHaritasi = React.useMemo(() => {
    const harita: Partial<Record<EkspertizParcaKodu, EkspertizKaydi>> = {};
    for (const kayit of kayitlar) {
      harita[kayit.parca] = kayit;
    }
    return harita;
  }, [kayitlar]);

  const ozet = React.useMemo(
    () => ekspertizOzetiHesapla(kayitlar, rapor),
    [kayitlar, rapor],
  );

  const mikronYorum = ekspertizMikronYorumla(ozet.ortalamaMikron);

  const parcaKaydet = async (
    parca: EkspertizParcaKodu,
    durum: EkspertizDurumu,
    mikron: number | null,
    not: string,
  ): Promise<void> => {
    await ekspertizParcaDurumuKaydet(aracId, parca, durum, { mikron, not });
    toast.basari(METINLER.ekspertiz.parcaKaydedildi);
  };

  const raporUstBilgiKaydet = async (veri: {
    tarih: string;
    firma: string;
    km: number | null;
    tramer_tutari: number | null;
    genel_not: string;
  }): Promise<void> => {
    await ekspertizRaporUstBilgiKaydet(aracId, veri);
    toast.basari(METINLER.ekspertiz.raporBilgisiKaydedildi);
  };

  const kontrolKalemiKaydet = async (
    kod: string,
    durum: EkspertizKontrolDurumu,
    not?: string,
  ): Promise<void> => {
    await ekspertizKontrolKalemiKaydet(aracId, kod, durum, not);
    toast.basari(METINLER.ekspertiz.kontrolKaydedildi);
  };

  if (parcalarYukleniyor || raporYukleniyor) {
    return <YuklemeDurumu kartSayisi={2} />;
  }

  const hata = parcalarHata ?? raporHata;
  if (hata) {
    return (
      <HataDurumu
        mesaj={hata}
        onTekrarDene={() => setYenilemeAnahtari((onceki) => onceki + 1)}
      />
    );
  }

  const puanTonu =
    ozet.kondisyonPuani >= 85
      ? 'success'
      : ozet.kondisyonPuani >= 65
        ? 'warning'
        : 'danger';

  const islemliToplam =
    ozet.lokalBoyaliSayisi +
    ozet.boyaliSayisi +
    ozet.sokTakSayisi +
    ozet.degisenSayisi;

  const altSekmeler: readonly {
    id: EkspertizAltSekme;
    etiket: string;
    ikon: React.ReactNode;
  }[] = [
    {
      id: 'kaporta',
      etiket: 'Kaporta & Boya',
      ikon: <Car className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: 'motor_mekanik',
      etiket: 'Motor & Mekanik',
      ikon: <Cog className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: 'sasi_podye_direk',
      etiket: 'Şasi, Podye & Direkler',
      ikon: <Layers className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: 'alt_takim_elektronik',
      etiket: 'Alt Takım & Elektronik',
      ikon: <Wrench className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  const durumSayilari: Record<EkspertizDurumu, number> = {
    orijinal: ozet.orijinalSayisi,
    lokal_boyali: ozet.lokalBoyaliSayisi,
    boyali: ozet.boyaliSayisi,
    sok_tak: ozet.sokTakSayisi,
    degisen: ozet.degisenSayisi,
  };

  return (
    <div className="space-y-5">
      {/* Üst KPI Özet Şeridi */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiKarti
          baslik="Kondisyon Puanı"
          deger={`${ozet.kondisyonPuani} / 100`}
          altMetin={
            ozet.kondisyonPuani >= 85
              ? 'Çok iyi genel durum'
              : ozet.kondisyonPuani >= 65
                ? 'Orta / işlemli durum'
                : 'Yoğun işlem veya kusur'
          }
          ton={puanTonu}
          ipucuMetni={METINLER.ekspertiz.puanIpucu}
          ikon={<ShieldCheck className="h-5 w-5" />}
        />

        <KpiKarti
          baslik="Kaporta Orijinallik"
          deger={`${ozet.orijinalSayisi} / 13`}
          altMetin={
            islemliToplam === 0
              ? 'Tamamı orijinal'
              : `${islemliToplam} parçada işlem var`
          }
          ton={islemliToplam === 0 ? 'success' : 'info'}
          ikon={<Activity className="h-5 w-5" />}
        />

        <KpiKarti
          baslik="Tramer Kaydı"
          deger={
            rapor?.tramer_tutari === null || rapor?.tramer_tutari === undefined
              ? 'Girilmedi'
              : rapor.tramer_tutari === 0
                ? '0 ₺'
                : tlBicimlendir(rapor.tramer_tutari)
          }
          altMetin={
            rapor?.tramer_tutari === 0
              ? 'Hasar kayıtsız'
              : rapor?.tramer_tutari
                ? 'Toplam SBM hasar tutarı'
                : 'Rapor bilgisinden ekleyin'
          }
          ton={
            rapor?.tramer_tutari && rapor.tramer_tutari > 0
              ? 'warning'
              : 'neutral'
          }
          ipucuMetni={METINLER.ekspertiz.tramerIpucu}
          ikon={<ShieldAlert className="h-5 w-5" />}
        />

        <KpiKarti
          baslik="Ort. Boya Kalınlığı"
          deger={
            ozet.ortalamaMikron !== null ? `${ozet.ortalamaMikron} µm` : '—'
          }
          altMetin={
            ozet.mikronOlculenSayisi > 0
              ? `${ozet.mikronOlculenSayisi} parça ölçüldü`
              : 'Henüz mikron girilmedi'
          }
          ton={mikronYorum ? mikronYorum.seviye : 'neutral'}
          ipucuMetni={METINLER.ekspertiz.mikronIpucu}
          rozet={
            mikronYorum ? (
              <Badge variant={mikronYorum.seviye}>{mikronYorum.etiket}</Badge>
            ) : undefined
          }
          ikon={<Gauge className="h-5 w-5" />}
        />
      </div>

      {/* Ekspertiz Rapor Üst Bilgileri ve Tramer */}
      <EkspertizRaporUstBilgi
        rapor={rapor}
        varsayilanKm={aracGuncelKm}
        onKaydet={raporUstBilgiKaydet}
      />

      {/* Alt Sekmeler */}
      <div
        role="tablist"
        aria-label="Ekspertiz bölümleri"
        className="flex flex-wrap gap-2"
      >
        {altSekmeler.map((oge) => {
          const aktif = oge.id === altSekme;
          return (
            <button
              key={oge.id}
              type="button"
              role="tab"
              aria-selected={aktif}
              onClick={() => setAltSekme(oge.id)}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                aktif
                  ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                  : 'border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              {oge.ikon}
              <span>{oge.etiket}</span>
            </button>
          );
        })}
      </div>

      {/* Aktif Alt Sekme İçeriği */}
      {altSekme === 'kaporta' ? (
        <Card>
          <CardHeader>
            <CardTitle>{METINLER.ekspertiz.baslik}</CardTitle>
            <CardDescription>{METINLER.ekspertiz.aciklama}</CardDescription>
          </CardHeader>

          <CardContent className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Sol: Gerçekçi 13 Parçalı SVG Şeması ve 5'li Lejant */}
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-border/80 bg-secondary/25 p-4 sm:p-5 lg:col-span-5">
              <EkspertizSvgArac
                parcaDurumlari={parcaHaritasi}
                parcaKayitHaritasi={parcaKayitHaritasi}
                seciliParca={seciliParca}
                etkinTema={etkinTema}
                onParcaSec={setSeciliParca}
              />

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs">
                {EKSPERTIZ_DURUMLARI.map((durum) => (
                  <span
                    key={durum.deger}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card px-2.5 py-1 font-medium text-foreground"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          etkinTema === 'koyu' ? durum.renkKoyu : durum.renkAcik,
                      }}
                      aria-hidden="true"
                    />
                    <span>
                      {durum.etiket} ({durumSayilari[durum.deger]})
                    </span>
                  </span>
                ))}
              </div>
            </div>

            {/* Sağ: Parça Düzenleyici + 13 Parça Listesi */}
            <div className="lg:col-span-7 min-w-0">
              <EkspertizParcaDuzenleyici
                seciliParca={seciliParca}
                parcaDurumlari={parcaHaritasi}
                parcaKayitHaritasi={parcaKayitHaritasi}
                onParcaSec={setSeciliParca}
                onParcaKaydet={parcaKaydet}
              />
            </div>
          </CardContent>
        </Card>
      ) : (
        <EkspertizKontrolListesi
          kategori={altSekme}
          kontroller={rapor?.kontroller ?? {}}
          onKalemKaydet={kontrolKalemiKaydet}
        />
      )}
    </div>
  );
}
