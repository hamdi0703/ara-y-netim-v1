import * as React from 'react';
import { Plus } from 'lucide-react';
import { hatirlatmalariOnceligeGoreSirala } from '@/calc/hatirlatmaHesaplari';
import { BosDurum, HataDurumu, Ikon, YuklemeDurumu } from '@/components/common/DurumVeBaslik';
import { OnayPenceresi } from '@/components/common/FormVeOnay';
import { Badge, cn } from '@/components/ui/TemelOge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastSistemi';
import { METINLER } from '@/core/metinler';
import type { Arac, AracBagliSayilar, Belge, Hatirlatma, IkonAnahtari, Masraf, YakitKaydi } from '@/core/tipler';
import { hatirlatmaSil, hatirlatmaTamamlandiDegistir, masrafSil, useHatirlatmalar, useMasraflar, useYakitKayitlari, yakitKaydiSil } from '@/data/altKayitlarRepo';
import { belgeSil, useBelgeler } from '@/data/aracEkRepo';
import { BelgeEkleDialog, BelgeKarti } from '@/features/belgeler/BelgeBilesenleri';
import { EkspertizBolumu } from '@/features/ekspertiz/EkspertizBilesenleri';
import { HatirlatmaFormDialog } from '@/features/hatirlatmalar/HatirlatmaFormDialog';
import { HatirlatmaKarti } from '@/features/hatirlatmalar/HatirlatmaKarti';
import { MasrafFormDialog } from '@/features/kayitlar/MasrafFormDialog';
import { MasrafKayitKarti, YakitKayitKarti } from '@/features/kayitlar/KayitKartlari';
import { YakitFormDialog } from '@/features/kayitlar/YakitFormDialog';

export interface AracDetayIslemlerProps {
  arac: Arac;
  araclar: Arac[];
  sayilar: AracBagliSayilar;
  yukleniyor: boolean;
}

type DetaySekme = 'yakit' | 'masraf' | 'hatirlatma' | 'belge' | 'ekspertiz';

type SilinecekKayit =
  | { tur: 'yakit'; kayit: YakitKaydi }
  | { tur: 'masraf'; kayit: Masraf }
  | { tur: 'hatirlatma'; kayit: Hatirlatma }
  | { tur: 'belge'; kayit: Belge };

/**
 * Araç detay sayfasında o araca özel yakıt, masraf, hatırlatma, belge ve ekspertiz sekmelerini yöneten bölüm.
 * Ne yapar: Tek aracın tüm kayıtlarını, PDF/fotoğraf belgelerini ve SVG ekspertiz şemasını bir arada sunar.
 * Neye bağlı: src/data hook'ları, BelgeEkleDialog, EkspertizBolumu ve kayıt form/kart bileşenlerine.
 * Nasıl çalışır: Seçili sekmeye göre ilgili listeyi, ekleme düğmesini ve onaylı silme penceresini yönetir.
 */
export function AracDetayIslemler({
  arac,
  araclar,
  sayilar,
  yukleniyor: sayilarYukleniyor,
}: AracDetayIslemlerProps): React.ReactElement {
  const toast = useToast();
  const [sekme, setSekme] = React.useState<DetaySekme>('yakit');
  const [yenilemeAnahtari, setYenilemeAnahtari] = React.useState(0);

  const {
    veri: yakitlar,
    yukleniyor: yakitYukleniyor,
    hata: yakitHata,
  } = useYakitKayitlari(arac.id, yenilemeAnahtari);
  const {
    veri: masraflar,
    yukleniyor: masrafYukleniyor,
    hata: masrafHata,
  } = useMasraflar(arac.id, yenilemeAnahtari);
  const {
    veri: hatirlatmalar,
    yukleniyor: hatirlatmaYukleniyor,
    hata: hatirlatmaHata,
  } = useHatirlatmalar(arac.id, yenilemeAnahtari);
  const {
    veri: belgeler,
    yukleniyor: belgeYukleniyor,
    hata: belgeHata,
  } = useBelgeler(arac.id, yenilemeAnahtari);

  const [yakitFormAcik, setYakitFormAcik] = React.useState(false);
  const [duzenlenecekYakit, setDuzenlenecekYakit] =
    React.useState<YakitKaydi | null>(null);
  const [masrafFormAcik, setMasrafFormAcik] = React.useState(false);
  const [duzenlenecekMasraf, setDuzenlenecekMasraf] =
    React.useState<Masraf | null>(null);
  const [hatirlatmaFormAcik, setHatirlatmaFormAcik] = React.useState(false);
  const [duzenlenecekHatirlatma, setDuzenlenecekHatirlatma] =
    React.useState<Hatirlatma | null>(null);
  const [belgeEkleAcik, setBelgeEkleAcik] = React.useState(false);
  const [silinecek, setSilinecek] = React.useState<SilinecekKayit | null>(null);
  const [siliniyor, setSiliniyor] = React.useState(false);

  const kmHaritasi = React.useMemo(
    () => new Map<number, number>([[arac.id, arac.guncel_km]]),
    [arac.id, arac.guncel_km],
  );

  const siraliHatirlatmalar = React.useMemo(
    () => hatirlatmalariOnceligeGoreSirala(hatirlatmalar, kmHaritasi),
    [hatirlatmalar, kmHaritasi],
  );

  const silmeyiOnayla = async (): Promise<void> => {
    if (!silinecek) {
      return;
    }
    setSiliniyor(true);
    try {
      if (silinecek.tur === 'yakit') {
        await yakitKaydiSil(silinecek.kayit.id);
      } else if (silinecek.tur === 'masraf') {
        await masrafSil(silinecek.kayit.id);
      } else if (silinecek.tur === 'hatirlatma') {
        await hatirlatmaSil(silinecek.kayit.id);
      } else {
        await belgeSil(silinecek.kayit.id);
      }
      setSilinecek(null);
      toast.basari(METINLER.toast.kayitSilindi);
    } finally {
      setSiliniyor(false);
    }
  };

  const aktifEkleAc = (): void => {
    if (sekme === 'yakit') {
      setDuzenlenecekYakit(null);
      setYakitFormAcik(true);
    } else if (sekme === 'masraf') {
      setDuzenlenecekMasraf(null);
      setMasrafFormAcik(true);
    } else if (sekme === 'hatirlatma') {
      setDuzenlenecekHatirlatma(null);
      setHatirlatmaFormAcik(true);
    } else if (sekme === 'belge') {
      setBelgeEkleAcik(true);
    }
  };

  const sekmeTanimlari: readonly {
    id: DetaySekme;
    etiket: string;
    ikon: IkonAnahtari;
    adet?: number;
  }[] = [
    { id: 'yakit', etiket: 'Yakıt', ikon: 'fuel', adet: sayilar.yakitSayisi },
    {
      id: 'masraf',
      etiket: 'Masraflar',
      ikon: 'wrench',
      adet: sayilar.masrafSayisi,
    },
    {
      id: 'hatirlatma',
      etiket: 'Hatırlatmalar',
      ikon: 'bell',
      adet: sayilar.hatirlatmaSayisi,
    },
    {
      id: 'belge',
      etiket: 'Belgeler',
      ikon: 'file',
      adet: sayilar.belgeSayisi,
    },
    {
      id: 'ekspertiz',
      etiket: 'Ekspertiz',
      ikon: 'shield',
    },
  ];

  const ekleDugmeMetni =
    sekme === 'yakit'
      ? METINLER.kayitlar.yakitEkle
      : sekme === 'masraf'
        ? METINLER.kayitlar.masrafEkle
        : sekme === 'hatirlatma'
          ? METINLER.kayitlar.hatirlatmaEkle
          : sekme === 'belge'
            ? METINLER.belgeler.ekleDugme
            : null;

  return (
    <section aria-labelledby="arac-islemler-baslik" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <h2
            id="arac-islemler-baslik"
            className="text-lg font-semibold tracking-tight text-foreground"
          >
            {METINLER.garajim.detayIslemlerBaslik}
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {METINLER.garajim.detayIslemlerAltBaslik}
          </p>
        </div>

        {ekleDugmeMetni && (
          <Button size="sm" onClick={aktifEkleAc}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{ekleDugmeMetni}</span>
          </Button>
        )}
      </div>

      <div
        role="tablist"
        aria-label="Araç kayıt sekmeleri"
        className="flex flex-wrap gap-2"
      >
        {sekmeTanimlari.map((oge) => {
          const aktif = oge.id === sekme;
          return (
            <button
              key={oge.id}
              type="button"
              role="tab"
              aria-selected={aktif}
              onClick={() => setSekme(oge.id)}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                aktif
                  ? 'border-primary bg-accent text-accent-foreground'
                  : 'border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              <Ikon ad={oge.ikon} className="h-4 w-4" />
              <span>{oge.etiket}</span>
              {typeof oge.adet === 'number' && (
                <Badge variant={aktif ? 'default' : 'secondary'}>
                  {sayilarYukleniyor ? '…' : oge.adet}
                </Badge>
              )}
            </button>
          );
        })}
      </div>

      {sekme === 'yakit' ? (
        yakitYukleniyor ? (
          <YuklemeDurumu kartSayisi={1} />
        ) : yakitHata ? (
          <HataDurumu
            mesaj={yakitHata}
            onTekrarDene={() => setYenilemeAnahtari((onceki) => onceki + 1)}
          />
        ) : yakitlar.length === 0 ? (
          <BosDurum
            ikon="fuel"
            baslik="Bu araç için yakıt kaydı yok"
            aciklama="İlk yakıt alımını ekleyerek tüketim ve km başı yakıt maliyetini izlemeye başlayın."
            aksiyonMetni={METINLER.kayitlar.yakitEkle}
            onAksiyon={aktifEkleAc}
          />
        ) : (
          <div className="space-y-3">
            {yakitlar.map((kayit) => (
              <YakitKayitKarti
                key={kayit.id}
                kayit={kayit}
                onDuzenle={(k) => {
                  setDuzenlenecekYakit(k);
                  setYakitFormAcik(true);
                }}
                onSil={(k) => setSilinecek({ tur: 'yakit', kayit: k })}
              />
            ))}
          </div>
        )
      ) : sekme === 'masraf' ? (
        masrafYukleniyor ? (
          <YuklemeDurumu kartSayisi={1} />
        ) : masrafHata ? (
          <HataDurumu
            mesaj={masrafHata}
            onTekrarDene={() => setYenilemeAnahtari((onceki) => onceki + 1)}
          />
        ) : masraflar.length === 0 ? (
          <BosDurum
            ikon="wrench"
            baslik="Bu araç için masraf kaydı yok"
            aciklama="Bakım, yağ, lastik, tamir, sigorta veya diğer harcamalarınızı buradan kaydedebilirsiniz."
            aksiyonMetni={METINLER.kayitlar.masrafEkle}
            onAksiyon={aktifEkleAc}
          />
        ) : (
          <div className="space-y-3">
            {masraflar.map((kayit) => (
              <MasrafKayitKarti
                key={kayit.id}
                kayit={kayit}
                onDuzenle={(k) => {
                  setDuzenlenecekMasraf(k);
                  setMasrafFormAcik(true);
                }}
                onSil={(k) => setSilinecek({ tur: 'masraf', kayit: k })}
              />
            ))}
          </div>
        )
      ) : sekme === 'hatirlatma' ? (
        hatirlatmaYukleniyor ? (
          <YuklemeDurumu kartSayisi={1} />
        ) : hatirlatmaHata ? (
          <HataDurumu
            mesaj={hatirlatmaHata}
            onTekrarDene={() => setYenilemeAnahtari((onceki) => onceki + 1)}
          />
        ) : siraliHatirlatmalar.length === 0 ? (
          <BosDurum
            ikon="bell"
            baslik={METINLER.hatirlatmalar.bosBaslik}
            aciklama={METINLER.hatirlatmalar.bosAciklama}
            aksiyonMetni={METINLER.kayitlar.hatirlatmaEkle}
            onAksiyon={aktifEkleAc}
          />
        ) : (
          <div className="space-y-3">
            {siraliHatirlatmalar.map(({ hatirlatma, durum }) => (
              <HatirlatmaKarti
                key={hatirlatma.id}
                hatirlatma={hatirlatma}
                durum={durum}
                arac={arac}
                onTamamlandiDegistir={(h) => {
                  void hatirlatmaTamamlandiDegistir(h.id, !h.tamamlandi);
                }}
                onDuzenle={(h) => {
                  setDuzenlenecekHatirlatma(h);
                  setHatirlatmaFormAcik(true);
                }}
                onSil={(h) => setSilinecek({ tur: 'hatirlatma', kayit: h })}
              />
            ))}
          </div>
        )
      ) : sekme === 'belge' ? (
        belgeYukleniyor ? (
          <YuklemeDurumu kartSayisi={1} />
        ) : belgeHata ? (
          <HataDurumu
            mesaj={belgeHata}
            onTekrarDene={() => setYenilemeAnahtari((onceki) => onceki + 1)}
          />
        ) : belgeler.length === 0 ? (
          <BosDurum
            ikon="file"
            baslik={METINLER.belgeler.bosBaslik}
            aciklama={METINLER.belgeler.bosAciklama}
            aksiyonMetni={METINLER.belgeler.ekleDugme}
            onAksiyon={aktifEkleAc}
          />
        ) : (
          <div className="space-y-3">
            {belgeler.map((belge) => (
              <BelgeKarti
                key={belge.id}
                belge={belge}
                onSil={(b) => setSilinecek({ tur: 'belge', kayit: b })}
              />
            ))}
          </div>
        )
      ) : (
        <EkspertizBolumu aracId={arac.id} aracGuncelKm={arac.guncel_km} />
      )}

      <YakitFormDialog
        acik={yakitFormAcik}
        onAcikDegis={(acik) => {
          setYakitFormAcik(acik);
          if (!acik) {
            setDuzenlenecekYakit(null);
          }
        }}
        araclar={araclar}
        varsayilanAracId={arac.id}
        duzenlenecekKayit={duzenlenecekYakit}
      />

      <MasrafFormDialog
        acik={masrafFormAcik}
        onAcikDegis={(acik) => {
          setMasrafFormAcik(acik);
          if (!acik) {
            setDuzenlenecekMasraf(null);
          }
        }}
        araclar={araclar}
        varsayilanAracId={arac.id}
        duzenlenecekKayit={duzenlenecekMasraf}
      />

      <HatirlatmaFormDialog
        acik={hatirlatmaFormAcik}
        onAcikDegis={(acik) => {
          setHatirlatmaFormAcik(acik);
          if (!acik) {
            setDuzenlenecekHatirlatma(null);
          }
        }}
        araclar={araclar}
        varsayilanAracId={arac.id}
        duzenlenecekKayit={duzenlenecekHatirlatma}
      />

      <BelgeEkleDialog
        acik={belgeEkleAcik}
        onAcikDegis={setBelgeEkleAcik}
        aracId={arac.id}
      />

      <OnayPenceresi
        acik={Boolean(silinecek)}
        onAcikDegis={(acik) => {
          if (!acik && !siliniyor) {
            setSilinecek(null);
          }
        }}
        baslik={
          silinecek?.tur === 'yakit'
            ? METINLER.kayitlar.silmeYakitBaslik
            : silinecek?.tur === 'masraf'
              ? METINLER.kayitlar.silmeMasrafBaslik
              : silinecek?.tur === 'hatirlatma'
                ? METINLER.hatirlatmalar.silmeBaslik
                : METINLER.belgeler.silmeBaslik
        }
        aciklama={
          silinecek?.tur === 'yakit'
            ? METINLER.kayitlar.silmeYakitAciklama
            : silinecek?.tur === 'masraf'
              ? METINLER.kayitlar.silmeMasrafAciklama
              : silinecek?.tur === 'hatirlatma'
                ? METINLER.hatirlatmalar.silmeAciklama
                : METINLER.belgeler.silmeAciklama
        }
        onayMetni={METINLER.genel.sil}
        tehlikeli
        yukleniyor={siliniyor}
        onOnayla={silmeyiOnayla}
      />
    </section>
  );
}
