import * as React from 'react';
import { FileSpreadsheet, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { aracTamAdiOlustur } from '@/calc/genelHesaplar';
import { bugunIsoTarih, tarihDonemIcindeMi } from '@/calc/bicimlendir';
import { csvDosyasiIndir, kayitlarCsvMetniOlustur } from '@/calc/dosyaDisaAktar';
import { hatirlatmalariOnceligeGoreSirala } from '@/calc/hatirlatmaHesaplari';
import { birlesikKayitlariOlustur } from '@/calc/raporHesaplari';
import { BosDurum, HataDurumu, Ikon, YuklemeDurumu } from '@/components/common/DurumVeBaslik';
import { OnayPenceresi } from '@/components/common/FormVeOnay';
import { Button } from '@/components/ui/Button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { cn } from '@/components/ui/TemelOge';
import { METINLER } from '@/core/metinler';
import { ROTALAR, KAYIT_DONEM_FILTRELERI, MASRAF_KATEGORILERI } from '@/core/sabitler';
import type { Hatirlatma, IkonAnahtari, KayitDonemFiltresi, Masraf, MasrafKategorisi, YakitKaydi } from '@/core/tipler';
import { hatirlatmaSil, hatirlatmaTamamlandiDegistir, masrafSil, useHatirlatmalar, useMasraflar, useYakitKayitlari, yakitKaydiSil } from '@/data/altKayitlarRepo';
import { useAktifArac } from '@/features/araclar/AktifAracSaglayici';
import { HatirlatmaFormDialog } from '@/features/hatirlatmalar/HatirlatmaFormDialog';
import { HatirlatmaKarti } from '@/features/hatirlatmalar/HatirlatmaKarti';
import { MasrafFormDialog } from '@/features/kayitlar/MasrafFormDialog';
import { MasrafKayitKarti, YakitKayitKarti } from '@/features/kayitlar/KayitKartlari';
import { YakitFormDialog } from '@/features/kayitlar/YakitFormDialog';

type KayitSekmesiId = 'tumu' | 'yakit' | 'masraf' | 'hatirlatma';

const SEKMELER: readonly {
  id: KayitSekmesiId;
  etiket: string;
  ikon: IkonAnahtari;
}[] = [
  { id: 'tumu', etiket: 'Tümü', ikon: 'file' },
  { id: 'yakit', etiket: 'Yakıt', ikon: 'fuel' },
  { id: 'masraf', etiket: 'Masraflar', ikon: 'wrench' },
  { id: 'hatirlatma', etiket: 'Hatırlatmalar', ikon: 'bell' },
];

type SilinecekHedef =
  | { tur: 'yakit'; kayit: YakitKaydi }
  | { tur: 'masraf'; kayit: Masraf }
  | { tur: 'hatirlatma'; kayit: Hatirlatma };

/**
 * Kayıtlar sayfasında yakıt, masraf ve hatırlatmaları filtreleyen ve yöneten ana bölüm bileşeni.
 * Ne yapar: Araç, kayıt türü, masraf kategorisi ve dönem filtreleriyle listeleme, ekleme, düzenleme ve onaylı silme sunar.
 * Neye bağlı: useAktifArac, src/data/altKayitlarRepo.ts hook'ları, src/calc fonksiyonları ve form pencerelerine.
 * Nasıl çalışır: Yükleme, hata ve boş durumları eksiksiz yönetir; 360 px genişlikte sararak taşma yapmaz.
 */
export function KayitlarYonetimBolumu(): React.ReactElement {
  const navigate = useNavigate();
  const { araclar, aktifAracId, yukleniyor: araclarYukleniyor } = useAktifArac();

  const [seciliSekme, setSeciliSekme] = React.useState<KayitSekmesiId>('tumu');
  const [aracFiltre, setAracFiltre] = React.useState<string>('tumu');
  const [kategoriFiltre, setKategoriFiltre] = React.useState<
    MasrafKategorisi | 'tumu'
  >('tumu');
  const [donemFiltre, setDonemFiltre] =
    React.useState<KayitDonemFiltresi>('tumu');
  const [yenilemeAnahtari, setYenilemeAnahtari] = React.useState(0);

  const filtreAracId = aracFiltre === 'tumu' ? null : Number(aracFiltre);

  const {
    veri: yakitlar,
    yukleniyor: yakitYukleniyor,
    hata: yakitHata,
  } = useYakitKayitlari(filtreAracId, yenilemeAnahtari);
  const {
    veri: masraflar,
    yukleniyor: masrafYukleniyor,
    hata: masrafHata,
  } = useMasraflar(filtreAracId, yenilemeAnahtari);
  const {
    veri: hatirlatmalar,
    yukleniyor: hatirlatmaYukleniyor,
    hata: hatirlatmaHata,
  } = useHatirlatmalar(filtreAracId, yenilemeAnahtari);

  const [yakitFormAcik, setYakitFormAcik] = React.useState(false);
  const [duzenlenecekYakit, setDuzenlenecekYakit] =
    React.useState<YakitKaydi | null>(null);
  const [masrafFormAcik, setMasrafFormAcik] = React.useState(false);
  const [duzenlenecekMasraf, setDuzenlenecekMasraf] =
    React.useState<Masraf | null>(null);
  const [hatirlatmaFormAcik, setHatirlatmaFormAcik] = React.useState(false);
  const [duzenlenecekHatirlatma, setDuzenlenecekHatirlatma] =
    React.useState<Hatirlatma | null>(null);

  const [silinecek, setSilinecek] = React.useState<SilinecekHedef | null>(null);
  const [siliniyor, setSiliniyor] = React.useState(false);

  const aracHaritasi = React.useMemo(
    () => new Map(araclar.map((arac) => [arac.id, arac])),
    [araclar],
  );
  const aracKmHaritasi = React.useMemo(
    () => new Map(araclar.map((arac) => [arac.id, arac.guncel_km])),
    [araclar],
  );

  const filtreliYakitlar = React.useMemo(
    () =>
      yakitlar.filter((kayit) =>
        tarihDonemIcindeMi(kayit.tarih, donemFiltre),
      ),
    [yakitlar, donemFiltre],
  );

  const filtreliMasraflar = React.useMemo(
    () =>
      masraflar.filter((kayit) => {
        if (kategoriFiltre !== 'tumu' && kayit.kategori !== kategoriFiltre) {
          return false;
        }
        return tarihDonemIcindeMi(kayit.tarih, donemFiltre);
      }),
    [masraflar, kategoriFiltre, donemFiltre],
  );

  const siraliHatirlatmalar = React.useMemo(
    () => hatirlatmalariOnceligeGoreSirala(hatirlatmalar, aracKmHaritasi),
    [hatirlatmalar, aracKmHaritasi],
  );

  const birlesikKayitlar = React.useMemo(
    () => birlesikKayitlariOlustur(filtreliYakitlar, filtreliMasraflar),
    [filtreliYakitlar, filtreliMasraflar],
  );

  const varsayilanFormAracId = filtreAracId ?? aktifAracId;
  const yukleniyor =
    araclarYukleniyor ||
    yakitYukleniyor ||
    masrafYukleniyor ||
    hatirlatmaYukleniyor;
  const hata = yakitHata ?? masrafHata ?? hatirlatmaHata;
  const aracAdiGoster = filtreAracId === null && araclar.length > 1;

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
      } else {
        await hatirlatmaSil(silinecek.kayit.id);
      }
      setSilinecek(null);
    } finally {
      setSiliniyor(false);
    }
  };

  if (!araclarYukleniyor && araclar.length === 0) {
    return (
      <BosDurum
        ikon="car"
        baslik={METINLER.kayitlar.aracsizBaslik}
        aciklama={METINLER.kayitlar.aracsizAciklama}
        aksiyonMetni={METINLER.kayitlar.aracsizDugme}
        onAksiyon={() => navigate(ROTALAR.garajim)}
      />
    );
  }

  const silmeBaslik =
    silinecek?.tur === 'yakit'
      ? METINLER.kayitlar.silmeYakitBaslik
      : silinecek?.tur === 'masraf'
        ? METINLER.kayitlar.silmeMasrafBaslik
        : METINLER.hatirlatmalar.silmeBaslik;

  const silmeAciklama =
    silinecek?.tur === 'yakit'
      ? METINLER.kayitlar.silmeYakitAciklama
      : silinecek?.tur === 'masraf'
        ? METINLER.kayitlar.silmeMasrafAciklama
        : METINLER.hatirlatmalar.silmeAciklama;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          onClick={() => {
            setDuzenlenecekYakit(null);
            setYakitFormAcik(true);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{METINLER.kayitlar.yakitEkle}</span>
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setDuzenlenecekMasraf(null);
            setMasrafFormAcik(true);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{METINLER.kayitlar.masrafEkle}</span>
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setDuzenlenecekHatirlatma(null);
            setHatirlatmaFormAcik(true);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{METINLER.kayitlar.hatirlatmaEkle}</span>
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={
            filtreliYakitlar.length === 0 && filtreliMasraflar.length === 0
          }
          onClick={() => {
            const csv = kayitlarCsvMetniOlustur(
              araclar,
              filtreliYakitlar,
              filtreliMasraflar,
            );
            csvDosyasiIndir(csv, `ototakip-kayitlar-${bugunIsoTarih()}.csv`);
          }}
        >
          <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
          <span>{METINLER.kayitlar.csvIndir}</span>
        </Button>
      </div>

      <div
        role="tablist"
        aria-label="Kayıt türleri"
        className="flex flex-wrap gap-2"
      >
        {SEKMELER.map((sekme) => {
          const aktif = sekme.id === seciliSekme;
          return (
            <button
              key={sekme.id}
              type="button"
              role="tab"
              aria-selected={aktif}
              onClick={() => setSeciliSekme(sekme.id)}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                aktif
                  ? 'border-primary bg-accent text-accent-foreground'
                  : 'border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              <Ikon ad={sekme.ikon} className="h-4 w-4" />
              <span>{sekme.etiket}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <Select value={aracFiltre} onValueChange={setAracFiltre}>
          <SelectTrigger aria-label="Araç filtresi">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tumu">{METINLER.genel.tumAraclar}</SelectItem>
            {araclar.map((arac) => (
              <SelectItem key={arac.id} value={String(arac.id)}>
                {aracTamAdiOlustur(arac)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {seciliSekme !== 'hatirlatma' && (
          <Select
            value={donemFiltre}
            onValueChange={(deger) =>
              setDonemFiltre(deger as KayitDonemFiltresi)
            }
          >
            <SelectTrigger aria-label="Tarih dönemi filtresi">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {KAYIT_DONEM_FILTRELERI.map((donem) => (
                <SelectItem key={donem.deger} value={donem.deger}>
                  {donem.etiket}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {(seciliSekme === 'masraf' || seciliSekme === 'tumu') && (
          <Select
            value={kategoriFiltre}
            onValueChange={(deger) =>
              setKategoriFiltre(deger as MasrafKategorisi | 'tumu')
            }
          >
            <SelectTrigger aria-label="Masraf kategori filtresi">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tumu">
                {METINLER.genel.tumKategoriler}
              </SelectItem>
              {MASRAF_KATEGORILERI.map((kat) => (
                <SelectItem key={kat.deger} value={kat.deger}>
                  {kat.etiket}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {yukleniyor ? (
        <YuklemeDurumu kartSayisi={2} />
      ) : hata ? (
        <HataDurumu
          mesaj={hata}
          onTekrarDene={() => setYenilemeAnahtari((onceki) => onceki + 1)}
        />
      ) : seciliSekme === 'hatirlatma' ? (
        siraliHatirlatmalar.length === 0 ? (
          <BosDurum
            ikon="bell"
            baslik={METINLER.hatirlatmalar.bosBaslik}
            aciklama={METINLER.hatirlatmalar.bosAciklama}
            aksiyonMetni={METINLER.kayitlar.hatirlatmaEkle}
            onAksiyon={() => {
              setDuzenlenecekHatirlatma(null);
              setHatirlatmaFormAcik(true);
            }}
          />
        ) : (
          <div className="space-y-3">
            {siraliHatirlatmalar.map(({ hatirlatma, durum }) => (
              <HatirlatmaKarti
                key={hatirlatma.id}
                hatirlatma={hatirlatma}
                durum={durum}
                arac={aracHaritasi.get(hatirlatma.arac_id)}
                aracAdiGoster={aracAdiGoster}
                onTamamlandiDegistir={(h) => {
                  void hatirlatmaTamamlandiDegistir(h.id, !h.tamamlandi);
                }}
                onDuzenle={(h) => {
                  setDuzenlenecekHatirlatma(h);
                  setHatirlatmaFormAcik(true);
                }}
                onSil={(h) =>
                  setSilinecek({ tur: 'hatirlatma', kayit: h })
                }
              />
            ))}
          </div>
        )
      ) : seciliSekme === 'yakit' ? (
        filtreliYakitlar.length === 0 ? (
          <BosDurum
            ikon="fuel"
            baslik={METINLER.kayitlar.bosBaslik}
            aciklama={METINLER.kayitlar.bosAciklama}
            aksiyonMetni={METINLER.kayitlar.yakitEkle}
            onAksiyon={() => {
              setDuzenlenecekYakit(null);
              setYakitFormAcik(true);
            }}
          />
        ) : (
          <div className="space-y-3">
            {filtreliYakitlar.map((kayit) => (
              <YakitKayitKarti
                key={kayit.id}
                kayit={kayit}
                arac={aracHaritasi.get(kayit.arac_id)}
                aracAdiGoster={aracAdiGoster}
                onDuzenle={(k) => {
                  setDuzenlenecekYakit(k);
                  setYakitFormAcik(true);
                }}
                onSil={(k) => setSilinecek({ tur: 'yakit', kayit: k })}
              />
            ))}
          </div>
        )
      ) : seciliSekme === 'masraf' ? (
        filtreliMasraflar.length === 0 ? (
          <BosDurum
            ikon="wrench"
            baslik={METINLER.kayitlar.bosBaslik}
            aciklama={METINLER.kayitlar.bosAciklama}
            aksiyonMetni={METINLER.kayitlar.masrafEkle}
            onAksiyon={() => {
              setDuzenlenecekMasraf(null);
              setMasrafFormAcik(true);
            }}
          />
        ) : (
          <div className="space-y-3">
            {filtreliMasraflar.map((kayit) => (
              <MasrafKayitKarti
                key={kayit.id}
                kayit={kayit}
                arac={aracHaritasi.get(kayit.arac_id)}
                aracAdiGoster={aracAdiGoster}
                onDuzenle={(k) => {
                  setDuzenlenecekMasraf(k);
                  setMasrafFormAcik(true);
                }}
                onSil={(k) => setSilinecek({ tur: 'masraf', kayit: k })}
              />
            ))}
          </div>
        )
      ) : birlesikKayitlar.length === 0 ? (
        <BosDurum
          ikon="file"
          baslik={METINLER.kayitlar.bosBaslik}
          aciklama={METINLER.kayitlar.bosAciklama}
          aksiyonMetni={METINLER.kayitlar.yakitEkle}
          onAksiyon={() => {
            setDuzenlenecekYakit(null);
            setYakitFormAcik(true);
          }}
        />
      ) : (
        <div className="space-y-3">
          {birlesikKayitlar.map((oge) =>
            oge.tur === 'yakit' ? (
              <YakitKayitKarti
                key={`yakit-${oge.id}`}
                kayit={oge.kayit}
                arac={aracHaritasi.get(oge.kayit.arac_id)}
                aracAdiGoster={aracAdiGoster}
                onDuzenle={(k) => {
                  setDuzenlenecekYakit(k);
                  setYakitFormAcik(true);
                }}
                onSil={(k) => setSilinecek({ tur: 'yakit', kayit: k })}
              />
            ) : (
              <MasrafKayitKarti
                key={`masraf-${oge.id}`}
                kayit={oge.kayit}
                arac={aracHaritasi.get(oge.kayit.arac_id)}
                aracAdiGoster={aracAdiGoster}
                onDuzenle={(k) => {
                  setDuzenlenecekMasraf(k);
                  setMasrafFormAcik(true);
                }}
                onSil={(k) => setSilinecek({ tur: 'masraf', kayit: k })}
              />
            ),
          )}
        </div>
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
        varsayilanAracId={varsayilanFormAracId}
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
        varsayilanAracId={varsayilanFormAracId}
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
        varsayilanAracId={varsayilanFormAracId}
        duzenlenecekKayit={duzenlenecekHatirlatma}
      />

      <OnayPenceresi
        acik={Boolean(silinecek)}
        onAcikDegis={(acik) => {
          if (!acik && !siliniyor) {
            setSilinecek(null);
          }
        }}
        baslik={silmeBaslik}
        aciklama={silmeAciklama}
        onayMetni={METINLER.genel.sil}
        tehlikeli
        yukleniyor={siliniyor}
        onOnayla={silmeyiOnayla}
      />
    </div>
  );
}
