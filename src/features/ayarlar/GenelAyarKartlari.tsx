import * as React from 'react';
import { Check, Monitor, Moon, Sun, HardDrive, ShieldCheck, Wifi, WifiOff } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn, Badge } from '@/components/ui/TemelOge';
import { METINLER } from '@/core/metinler';
import { TEMA_SECENEKLERI, UYGULAMA_BILGISI } from '@/core/sabitler';
import type { TemaModu, DepolamaDurumu } from '@/core/tipler';
import { useTema } from '@/features/tema/TemaSaglayici';
import { baytBicimlendir } from '@/calc/genelHesaplar';
import { Button } from '@/components/ui/Button';
import { depolamaDurumuOku, kaliciDepolamaIste } from '@/data/tercihler';
import { useAktifArac } from '@/features/araclar/AktifAracSaglayici';

/**
 * Tema seçeneğine karşılık gelen ikonu döndürür.
 * Ne yapar: Sistem, Açık ve Koyu seçenekleri için uygun Lucide ikonunu verir.
 * Neye bağlı: lucide-react (Monitor, Sun, Moon) ve TemaModu tipine.
 * Nasıl çalışır: Switch eşlemesiyle SVG ikonu döndürür.
 */
function temaIkonuGetir(mod: TemaModu): React.ReactElement {
  switch (mod) {
    case 'sistem':
      return <Monitor className="h-5 w-5" aria-hidden="true" />;
    case 'acik':
      return <Sun className="h-5 w-5" aria-hidden="true" />;
    case 'koyu':
      return <Moon className="h-5 w-5" aria-hidden="true" />;
  }
}

/**
 * Ayarlar sayfasında Sistem / Açık / Koyu tema seçimini yöneten kart bileşeni.
 * Ne yapar: Kullanıcının görünüm temasını tek dokunuşla değiştirmesini sağlar.
 * Neye bağlı: useTema bağlamı, TEMA_SECENEKLERI ve Card bileşenlerine.
 * Nasıl çalışır: Erişilebilir radyo grubu olarak çalışır; seçim anında uygulanır ve localStorage'a kaydedilir.
 */
export function TemaSeciciKarti(): React.ReactElement {
  const { temaModu, temaModuAyarla } = useTema();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{METINLER.ayarlar.temaBaslik}</CardTitle>
        <CardDescription>{METINLER.ayarlar.temaAciklama}</CardDescription>
      </CardHeader>

      <CardContent>
        <div
          role="radiogroup"
          aria-label={METINLER.ayarlar.temaBaslik}
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        >
          {TEMA_SECENEKLERI.map((secenek) => {
            const seciliMi = temaModu === secenek.deger;
            return (
              <button
                key={secenek.deger}
                type="button"
                role="radio"
                aria-checked={seciliMi}
                onClick={() => temaModuAyarla(secenek.deger)}
                className={cn(
                  'flex min-h-14 flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                  seciliMi
                    ? 'border-primary bg-accent/60 text-foreground'
                    : 'border-border bg-card text-foreground hover:bg-secondary/60',
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-xl',
                      seciliMi
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-muted-foreground',
                    )}
                  >
                    {temaIkonuGetir(secenek.deger)}
                  </span>
                  {seciliMi && (
                    <Check
                      className="h-5 w-5 text-primary shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold">{secenek.etiket}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {secenek.aciklama}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Ayarlar sayfasında kalıcı depolama izni, kota kullanımı, çevrimdışı durum ve gizlilik metnini gösteren kart.
 * Ne yapar: Tarayıcı depolama durumunu gösterir, `navigator.storage.persist()` izni istemeye olanak tanır ve gizlilik beyanını sunar.
 * Neye bağlı: src/data/tercihler.ts (depolamaDurumuOku, kaliciDepolamaIste), baytBicimlendir ve useAktifArac bağlamına.
 * Nasıl çalışır: Çevrimiçi/çevrimdışı olaylarını ve depolama tahminini canlı izler.
 */
export function UygulamaBilgiKarti(): React.ReactElement {
  const { araclar } = useAktifArac();
  const [cevrimici, setCevrimici] = React.useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [depolama, setDepolama] = React.useState<DepolamaDurumu | null>(null);
  const [izinIsteniyor, setIzinIsteniyor] = React.useState(false);

  const depolamayiYukle = React.useCallback(async (): Promise<void> => {
    const durum = await depolamaDurumuOku();
    setDepolama(durum);
  }, []);

  React.useEffect(() => {
    void depolamayiYukle();
    const cevrimiciOldu = (): void => setCevrimici(true);
    const cevrimdisiOldu = (): void => setCevrimici(false);
    window.addEventListener('online', cevrimiciOldu);
    window.addEventListener('offline', cevrimdisiOldu);
    return () => {
      window.removeEventListener('online', cevrimiciOldu);
      window.removeEventListener('offline', cevrimdisiOldu);
    };
  }, [depolamayiYukle]);

  const kaliciIzinIste = async (): Promise<void> => {
    setIzinIsteniyor(true);
    try {
      await kaliciDepolamaIste();
      await depolamayiYukle();
    } finally {
      setIzinIsteniyor(false);
    }
  };

  const kullanimMetni =
    depolama?.kullanilanBayt !== null && depolama?.kullanilanBayt !== undefined
      ? depolama.kotaBayt
        ? `${baytBicimlendir(depolama.kullanilanBayt)} / ${baytBicimlendir(depolama.kotaBayt)}`
        : baytBicimlendir(depolama.kullanilanBayt)
      : 'Hesaplanamadı';

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-primary" aria-hidden="true" />
            <span>{METINLER.ayarlar.depolamaBaslik}</span>
          </CardTitle>
          <Badge variant={cevrimici ? 'default' : 'secondary'}>
            {cevrimici ? (
              <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {cevrimici
                ? METINLER.ayarlar.cevrimiciDurum
                : METINLER.ayarlar.cevrimdisiDurum}
            </span>
          </Badge>
        </div>
        <CardDescription>{METINLER.ayarlar.depolamaAciklama}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-secondary/50 px-4 py-3">
            <dt className="text-xs text-muted-foreground">Uygulama</dt>
            <dd className="mt-1 text-sm font-semibold text-foreground">
              {UYGULAMA_BILGISI.ad} v{UYGULAMA_BILGISI.surum}
            </dd>
          </div>
          <div className="rounded-xl bg-secondary/50 px-4 py-3">
            <dt className="text-xs text-muted-foreground">Kayıtlı Araç</dt>
            <dd className="mt-1 text-sm font-semibold text-foreground">
              {araclar.length} araç
            </dd>
          </div>
          <div className="rounded-xl bg-secondary/50 px-4 py-3">
            <dt className="text-xs text-muted-foreground">Depolama Kullanımı</dt>
            <dd className="mt-1 truncate text-sm font-semibold text-foreground">
              {kullanimMetni}
            </dd>
          </div>
        </dl>

        {depolama?.destekleniyor && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-secondary/35 px-4 py-3">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-foreground">
                Kalıcı Depolama Durumu
              </p>
              <p className="text-xs text-muted-foreground">
                {depolama.kaliciMi
                  ? METINLER.ayarlar.kaliciAktif
                  : METINLER.ayarlar.kaliciPasif}
              </p>
            </div>
            {!depolama.kaliciMi && (
              <Button
                size="sm"
                variant="outline"
                disabled={izinIsteniyor}
                onClick={() => {
                  void kaliciIzinIste();
                }}
              >
                {METINLER.ayarlar.kaliciDepolamaIstek}
              </Button>
            )}
          </div>
        )}

        <div className="flex items-start gap-2.5 rounded-xl border border-border bg-secondary/40 p-4 text-xs text-muted-foreground leading-relaxed">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <p>{METINLER.ayarlar.gizlilikMetni}</p>
        </div>
      </CardContent>
    </Card>
  );
}
