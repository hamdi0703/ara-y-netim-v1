import * as React from 'react';
import {
  CheckCircle2,
  Paintbrush,
  Replace,
  Save,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { ekspertizMikronYorumla } from '@/calc/genelHesaplar';
import { BilgiIpucu } from '@/components/common/BilgiIpucu';
import { Button } from '@/components/ui/Button';
import { Badge, Input, Label, cn } from '@/components/ui/TemelOge';
import { METINLER } from '@/core/metinler';
import {
  DOGRULAMA_SINIRLARI,
  EKSPERTIZ_DURUMLARI,
  EKSPERTIZ_PARCALARI,
  ekspertizDurumEtiketiGetir,
  ekspertizParcaAdiGetir,
} from '@/core/sabitler';
import type {
  EkspertizDurumu,
  EkspertizKaydi,
  EkspertizParcaKodu,
} from '@/core/tipler';

export interface EkspertizParcaDuzenleyiciProps {
  seciliParca: EkspertizParcaKodu;
  parcaDurumlari: Record<EkspertizParcaKodu, EkspertizDurumu>;
  parcaKayitHaritasi: Partial<Record<EkspertizParcaKodu, EkspertizKaydi>>;
  onParcaSec: (parca: EkspertizParcaKodu) => void;
  onParcaKaydet: (
    parca: EkspertizParcaKodu,
    durum: EkspertizDurumu,
    mikron: number | null,
    not: string,
  ) => Promise<void>;
}

/**
 * Kaporta durumuna göre renkli Badge varyantı döndürür.
 * Ne yapar: 5 ekspertiz durumunu anlamsal rozet stiliyle eşler.
 * Neye bağlı: EkspertizDurumu değerine.
 * Nasıl çalışır: Orijinal için `success`, Lokal Boyalı için `info`, Boyalı için `warning`, Sök-Tak için `default`, Değişen için `danger` döndürür.
 */
export function ekspertizDurumRozetVaryanti(
  durum: EkspertizDurumu,
): 'success' | 'info' | 'warning' | 'danger' | 'default' {
  switch (durum) {
    case 'orijinal':
      return 'success';
    case 'lokal_boyali':
      return 'info';
    case 'boyali':
      return 'warning';
    case 'degisen':
      return 'danger';
    case 'sok_tak':
      return 'default';
  }
}

/**
 * Kaporta durumuna uygun Lucide ikonunu döndürür.
 * Ne yapar: Renk körlüğü dostu, yalnızca renge dayanmayan durum gösterimi sağlar.
 * Neye bağlı: lucide-react ikonlarına.
 * Nasıl çalışır: Duruma göre anlamlı simge döndürür.
 */
function durumIkonuGetir(durum: EkspertizDurumu): React.ReactElement {
  switch (durum) {
    case 'orijinal':
      return <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'lokal_boyali':
      return <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'boyali':
      return <Paintbrush className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'sok_tak':
      return <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case 'degisen':
      return <Replace className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
}

/**
 * Seçili kaporta parçası için 5 durum seçimi, mikron boya kalınlığı, parça notu ve 13 parça hızlı listesi bileşeni.
 * Ne yapar: Kullanıcının şemadan veya listeden seçtiği parçanın ekspertiz detaylarını düzenleyip kaydetmesini sağlar.
 * Neye bağlı: EKSPERTIZ_DURUMLARI, EKSPERTIZ_PARCALARI, ekspertizMikronYorumla ve BilgiIpucu bileşenine.
 * Nasıl çalışır: Durum tıklandığında anında kaydeder; mikron ve not değişikliklerini doğrulayarak kaydeder.
 */
export function EkspertizParcaDuzenleyici({
  seciliParca,
  parcaDurumlari,
  parcaKayitHaritasi,
  onParcaSec,
  onParcaKaydet,
}: EkspertizParcaDuzenleyiciProps): React.ReactElement {
  const seciliDurum = parcaDurumlari[seciliParca];
  const mevcutKayit = parcaKayitHaritasi[seciliParca];

  const [mikronMetin, setMikronMetin] = React.useState<string>('');
  const [notMetin, setNotMetin] = React.useState<string>('');
  const [kaydediliyor, setKaydediliyor] = React.useState(false);
  const [hata, setHata] = React.useState<string | null>(null);
  const [listeFiltresi, setListeFiltresi] = React.useState<'tumu' | 'islemli'>(
    'tumu',
  );

  React.useEffect(() => {
    setMikronMetin(
      typeof mevcutKayit?.mikron === 'number' && mevcutKayit.mikron > 0
        ? String(mevcutKayit.mikron)
        : '',
    );
    setNotMetin(mevcutKayit?.not ?? '');
    setHata(null);
  }, [seciliParca, mevcutKayit?.mikron, mevcutKayit?.not]);

  const sayisalMikron =
    mikronMetin.trim() === '' ? null : Number(mikronMetin.trim());
  const mikronYorum =
    sayisalMikron !== null && Number.isFinite(sayisalMikron)
      ? ekspertizMikronYorumla(sayisalMikron)
      : null;

  const mikronDogrula = (): number | null | 'hata' => {
    if (mikronMetin.trim() === '') {
      return null;
    }
    const deger = Number(mikronMetin.trim());
    if (
      !Number.isInteger(deger) ||
      deger < 0 ||
      deger > DOGRULAMA_SINIRLARI.maxMikron
    ) {
      setHata(
        `Boya kalınlığı 0 ile ${DOGRULAMA_SINIRLARI.maxMikron} µm arasında tam sayı olmalıdır.`,
      );
      return 'hata';
    }
    return deger;
  };

  const durumSecildi = async (yeniDurum: EkspertizDurumu): Promise<void> => {
    const mikron = mikronDogrula();
    if (mikron === 'hata') {
      return;
    }
    setHata(null);
    setKaydediliyor(true);
    try {
      await onParcaKaydet(seciliParca, yeniDurum, mikron, notMetin);
    } catch (yakalanan) {
      setHata(
        yakalanan instanceof Error
          ? yakalanan.message
          : METINLER.genel.beklenmeyenHata,
      );
    } finally {
      setKaydediliyor(false);
    }
  };

  const detayKaydet = async (olay: React.FormEvent): Promise<void> => {
    olay.preventDefault();
    const mikron = mikronDogrula();
    if (mikron === 'hata') {
      return;
    }
    if (notMetin.trim().length > DOGRULAMA_SINIRLARI.maxEkspertizNotUzunlugu) {
      setHata(
        `Parça notu en fazla ${DOGRULAMA_SINIRLARI.maxEkspertizNotUzunlugu} karakter olabilir.`,
      );
      return;
    }
    setHata(null);
    setKaydediliyor(true);
    try {
      await onParcaKaydet(seciliParca, seciliDurum, mikron, notMetin);
    } catch (yakalanan) {
      setHata(
        yakalanan instanceof Error
          ? yakalanan.message
          : METINLER.genel.beklenmeyenHata,
      );
    } finally {
      setKaydediliyor(false);
    }
  };

  const gorunenParcalar = EKSPERTIZ_PARCALARI.filter((parca) =>
    listeFiltresi === 'tumu' ? true : parcaDurumlari[parca.deger] !== 'orijinal',
  );

  return (
    <div className="space-y-4 min-w-0">
      {/* Seçili Parça Düzenleme Kartı */}
      <div className="rounded-2xl border border-primary/25 bg-secondary/35 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              {METINLER.ekspertiz.seciliParcaEtiket}
            </p>
            <h3 className="mt-0.5 text-lg font-bold text-foreground">
              {ekspertizParcaAdiGetir(seciliParca)}
            </h3>
          </div>
          <Badge variant={ekspertizDurumRozetVaryanti(seciliDurum)}>
            {durumIkonuGetir(seciliDurum)}
            <span>{ekspertizDurumEtiketiGetir(seciliDurum)}</span>
          </Badge>
        </div>

        {/* 5 Durum Seçimi */}
        <div
          role="group"
          aria-label={`${ekspertizParcaAdiGetir(seciliParca)} durum seçimi`}
          className="grid grid-cols-2 gap-2 sm:grid-cols-3"
        >
          {EKSPERTIZ_DURUMLARI.map((durum) => {
            const aktif = seciliDurum === durum.deger;
            return (
              <button
                key={durum.deger}
                type="button"
                disabled={kaydediliyor}
                aria-pressed={aktif}
                onClick={() => {
                  void durumSecildi(durum.deger);
                }}
                className={cn(
                  'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                  !aktif &&
                    'border-border bg-card text-foreground hover:bg-secondary',
                  aktif &&
                    durum.deger === 'orijinal' &&
                    'border-success bg-success text-white shadow-xs',
                  aktif &&
                    durum.deger === 'lokal_boyali' &&
                    'border-info bg-info text-white shadow-xs',
                  aktif &&
                    durum.deger === 'boyali' &&
                    'border-warning bg-warning text-white shadow-xs',
                  aktif &&
                    durum.deger === 'sok_tak' &&
                    'border-violet-600 bg-violet-600 text-white shadow-xs',
                  aktif &&
                    durum.deger === 'degisen' &&
                    'border-danger bg-danger text-white shadow-xs',
                )}
              >
                {durumIkonuGetir(durum.deger)}
                <span className="truncate">{durum.etiket}</span>
              </button>
            );
          })}
        </div>

        {/* Mikron & Not Formu */}
        <form onSubmit={detayKaydet} className="space-y-3 pt-1">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <Label htmlFor="ekspertiz-mikron" className="text-xs">
                  Boya Kalınlığı (µm)
                </Label>
                <BilgiIpucu
                  baslik="Mikron (µm) Referansı"
                  metin={METINLER.ekspertiz.mikronIpucu}
                  etiket="Mikron boya kalınlığı hakkında bilgi"
                  hiza="sag"
                />
              </div>
              <Input
                id="ekspertiz-mikron"
                type="number"
                inputMode="numeric"
                min={0}
                max={DOGRULAMA_SINIRLARI.maxMikron}
                placeholder="Örn. 115"
                value={mikronMetin}
                onChange={(olay) => setMikronMetin(olay.target.value)}
              />
              {mikronYorum && (
                <Badge variant={mikronYorum.seviye} className="mt-1">
                  {mikronYorum.etiket}
                </Badge>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ekspertiz-parca-not" className="text-xs">
                Parça İşlem Notu
              </Label>
              <Input
                id="ekspertiz-parca-not"
                maxLength={DOGRULAMA_SINIRLARI.maxEkspertizNotUzunlugu}
                placeholder="Örn. Çizik kaynaklı lokal boya"
                value={notMetin}
                onChange={(olay) => setNotMetin(olay.target.value)}
              />
            </div>
          </div>

          {hata && (
            <p role="alert" className="text-xs font-medium text-danger">
              {hata}
            </p>
          )}

          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={kaydediliyor}>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>
                {kaydediliyor ? METINLER.genel.kaydediliyor : 'Mikron ve Notu Kaydet'}
              </span>
            </Button>
          </div>
        </form>
      </div>

      {/* 13 Parçanın Hızlı Liste Görünümü */}
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-foreground">
            Kaporta Parça Listesi (13 Parça)
          </p>
          <div className="inline-flex rounded-xl border border-border bg-secondary/60 p-0.5">
            <button
              type="button"
              onClick={() => setListeFiltresi('tumu')}
              className={cn(
                'rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                listeFiltresi === 'tumu'
                  ? 'bg-card text-foreground shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              Tümü (13)
            </button>
            <button
              type="button"
              onClick={() => setListeFiltresi('islemli')}
              className={cn(
                'rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                listeFiltresi === 'islemli'
                  ? 'bg-card text-foreground shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              İşlemliler
            </button>
          </div>
        </div>

        {gorunenParcalar.length === 0 ? (
          <p className="py-3 text-center text-xs text-muted-foreground">
            {METINLER.ekspertiz.tumOrijinalNot}
          </p>
        ) : (
          <ul className="max-h-64 divide-y divide-border/70 overflow-y-auto pr-1">
            {gorunenParcalar.map((parca) => {
              const durum = parcaDurumlari[parca.deger];
              const kayit = parcaKayitHaritasi[parca.deger];
              const seciliMi = parca.deger === seciliParca;

              return (
                <li key={parca.deger}>
                  <button
                    type="button"
                    onClick={() => onParcaSec(parca.deger)}
                    className={cn(
                      'flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer',
                      seciliMi
                        ? 'bg-accent/70 text-accent-foreground'
                        : 'hover:bg-secondary/70',
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {parca.etiket}
                      </p>
                      {(kayit?.mikron || kayit?.not) && (
                        <p className="truncate text-[11px] text-muted-foreground">
                          {kayit.mikron ? `${kayit.mikron} µm` : ''}
                          {kayit.mikron && kayit.not ? ' · ' : ''}
                          {kayit.not ?? ''}
                        </p>
                      )}
                    </div>
                    <Badge variant={ekspertizDurumRozetVaryanti(durum)}>
                      {ekspertizDurumEtiketiGetir(durum)}
                    </Badge>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
