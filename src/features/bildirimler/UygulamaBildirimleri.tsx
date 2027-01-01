import * as React from 'react';
import { RefreshCw, X, Archive, Share } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import { Button } from '@/components/ui/Button';
import { METINLER } from '@/core/metinler';
import { Link } from 'react-router-dom';
import { bugunIsoTarih } from '@/calc/bicimlendir';
import { iphoneKurulumRehberiGerekliMi, yedekHatirlatmaDurumuHesapla } from '@/calc/genelHesaplar';
import { Card, CardContent } from '@/components/ui/Card';
import { ROTALAR } from '@/core/sabitler';
import { iosRehberKapatKaydet, iosRehberKapatildiMi, kaliciDepolamaIste, sonYedekTarihiOku, yedekHatirlatmaKapatmaTarihiKaydet, yedekHatirlatmaKapatmaTarihiOku } from '@/data/tercihler';

/**
 * PWA yeni sürümü hazır olduğunda kullanıcıya "Güncelle" bildirimi gösteren bileşen.
 * Ne yapar: Service Worker'ı `registerType: 'prompt'` ile kaydeder; güncelleme algılanınca şerit bildirim gösterir.
 * Neye bağlı: virtual:pwa-register, Button ve METINLER.bildirimler sabitlerine.
 * Nasıl çalışır: Kullanıcı "Güncelle" düğmesine bastığında yeni Service Worker'ı etkinleştirip sayfayı yeniler.
 */
export function PwaGuncellemeBildirimi(): React.ReactElement | null {
  const [guncellemeVar, setGuncellemeVar] = React.useState(false);
  const guncelleRef = React.useRef<((reloadPage?: boolean) => Promise<void>) | null>(
    null,
  );

  React.useEffect(() => {
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        setGuncellemeVar(true);
      },
    });
    guncelleRef.current = updateSW;
  }, []);

  if (!guncellemeVar) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 top-4 z-50 mx-auto max-w-lg rounded-2xl border border-primary/40 bg-card p-4 shadow-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <RefreshCw className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="text-sm font-bold text-foreground">
              {METINLER.bildirimler.yeniSurumBaslik}
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {METINLER.bildirimler.yeniSurumAciklama}
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          aria-label={METINLER.genel.kapat}
          onClick={() => setGuncellemeVar(false)}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      <div className="mt-3 flex justify-end gap-2">
        <Button
          size="sm"
          onClick={() => {
            void guncelleRef.current?.(true);
          }}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>{METINLER.bildirimler.guncelleDugme}</span>
        </Button>
      </div>
    </div>
  );
}

export interface SistemUyarilariBolumuProps {
  aracSayisi: number;
}

/**
 * Ana Sayfa'da kalıcı depolama iznini isteyen, 30 günlük yedekleme hatırlatmasını ve iPhone Ana Ekrana Ekle rehberini gösteren bölüm.
 * Ne yapar: Uzun süredir yedek alınmadıysa nazikçe hatırlatır; iPhone Safari kullanıcılarına kurulum yönlendirmesi verir.
 * Neye bağlı: src/calc/depolamaHesaplari.ts, src/data/tercihler.ts ve react-router-dom (Link) bileşenlerine.
 * Nasıl çalışır: Açılışta tek sefer sessizce `navigator.storage.persist()` ister; her iki uyarı kartı da kullanıcı tarafından kapatılabilir.
 */
export function SistemUyarilariBolumu({
  aracSayisi,
}: SistemUyarilariBolumuProps): React.ReactElement | null {
  const [yedekKapatmaTarihi, setYedekKapatmaTarihi] = React.useState<
    string | null
  >(() => yedekHatirlatmaKapatmaTarihiOku());
  const [iosGoster, setIosGoster] = React.useState<boolean>(() => {
    if (typeof window === 'undefined' || iosRehberKapatildiMi()) {
      return false;
    }
    const nav = window.navigator as Navigator & { standalone?: boolean };
    const standalone =
      Boolean(nav.standalone) ||
      window.matchMedia('(display-mode: standalone)').matches;
    return iphoneKurulumRehberiGerekliMi(nav.userAgent, standalone);
  });

  React.useEffect(() => {
    void kaliciDepolamaIste();
  }, []);

  const yedekDurumu = React.useMemo(
    () =>
      yedekHatirlatmaDurumuHesapla(
        sonYedekTarihiOku(),
        aracSayisi,
        yedekKapatmaTarihi,
      ),
    [aracSayisi, yedekKapatmaTarihi],
  );

  if (!yedekDurumu.gosterilmeli && !iosGoster) {
    return null;
  }

  return (
    <div className="space-y-3">
      {yedekDurumu.gosterilmeli && (
        <Card className="border-amber-500/45 bg-amber-50/60 dark:border-amber-500/40 dark:bg-amber-950/20">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
                  <Archive className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-bold text-foreground">
                    {METINLER.yedekleme.hatirlatmaBaslik}
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {yedekDurumu.sebep === 'suresi_gecti'
                      ? METINLER.yedekleme.hatirlatmaGecikti
                      : METINLER.yedekleme.hatirlatmaHicAlinmadi}
                  </p>
                  <div className="pt-1">
                    <Button asChild size="sm" variant="outline">
                      <Link to={ROTALAR.ayarlar}>
                        {METINLER.yedekleme.simdiYedekle}
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                aria-label="Yedek hatırlatmasını bugün gizle"
                onClick={() => {
                  const bugun = bugunIsoTarih();
                  yedekHatirlatmaKapatmaTarihiKaydet(bugun);
                  setYedekKapatmaTarihi(bugun);
                }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {iosGoster && (
        <Card className="border-primary/35 bg-accent/40">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Share className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-bold text-foreground">
                    {METINLER.bildirimler.iosBaslik}
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {METINLER.bildirimler.iosAciklama}
                  </p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                aria-label="iPhone kurulum rehberini kapat"
                onClick={() => {
                  iosRehberKapatKaydet();
                  setIosGoster(false);
                }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
