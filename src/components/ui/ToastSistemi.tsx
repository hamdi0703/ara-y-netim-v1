import * as React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { cn } from '@/components/ui/TemelOge';

export type ToastTuru = 'basari' | 'hata' | 'uyari' | 'bilgi';

export interface ToastMesaji {
  id: number;
  tur: ToastTuru;
  mesaj: string;
}

export interface ToastBaglamDegeri {
  toastGoster: (mesaj: string, tur?: ToastTuru) => void;
  basari: (mesaj: string) => void;
  hata: (mesaj: string) => void;
  uyari: (mesaj: string) => void;
  bilgi: (mesaj: string) => void;
}

const ToastBaglami = React.createContext<ToastBaglamDegeri | null>(null);

const TOAST_SURE_MS = 4000;

/**
 * Uygulama genelinde işlem sonuçlarını anlık ve erişilebilir biçimde bildiren Toast sağlayıcısı.
 * Ne yapar: Başarı (yeşil), hata (kırmızı), uyarı (sarı) ve bilgi (mavi) ikonlu bildirimleri ekran köşesinde gösterir.
 * Neye bağlı: lucide-react ikonlarına ve global anlamsal CSS token'larına.
 * Nasıl çalışır: Bildirimleri sıraya alır, 4 saniye sonra otomatik kapatır ve manuel kapatma düğmesi sunar.
 */
export function ToastSaglayici({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const [bildirimler, setBildirimler] = React.useState<ToastMesaji[]>([]);
  const sayacRef = React.useRef(1);

  const kapat = React.useCallback((id: number): void => {
    setBildirimler((onceki) => onceki.filter((oge) => oge.id !== id));
  }, []);

  const toastGoster = React.useCallback(
    (mesaj: string, tur: ToastTuru = 'basari'): void => {
      const yeniId = sayacRef.current++;
      setBildirimler((onceki) => [...onceki.slice(-3), { id: yeniId, tur, mesaj }]);
      window.setTimeout(() => {
        kapat(yeniId);
      }, TOAST_SURE_MS);
    },
    [kapat],
  );

  const deger = React.useMemo<ToastBaglamDegeri>(
    () => ({
      toastGoster,
      basari: (mesaj: string) => toastGoster(mesaj, 'basari'),
      hata: (mesaj: string) => toastGoster(mesaj, 'hata'),
      uyari: (mesaj: string) => toastGoster(mesaj, 'uyari'),
      bilgi: (mesaj: string) => toastGoster(mesaj, 'bilgi'),
    }),
    [toastGoster],
  );

  return (
    <ToastBaglami.Provider value={deger}>
      {children}
      <div
        aria-live="polite"
        aria-label="İşlem bildirimleri"
        className="pointer-events-none fixed inset-x-3 top-3 z-50 flex flex-col items-end gap-2 sm:inset-x-auto sm:right-5 sm:top-5 sm:w-full sm:max-w-sm"
      >
        {bildirimler.map((oge) => {
          const ikon =
            oge.tur === 'basari' ? (
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-success"
                aria-hidden="true"
              />
            ) : oge.tur === 'hata' ? (
              <XCircle
                className="h-5 w-5 shrink-0 text-danger"
                aria-hidden="true"
              />
            ) : oge.tur === 'uyari' ? (
              <AlertTriangle
                className="h-5 w-5 shrink-0 text-warning"
                aria-hidden="true"
              />
            ) : (
              <Info
                className="h-5 w-5 shrink-0 text-info"
                aria-hidden="true"
              />
            );

          return (
            <div
              key={oge.id}
              role="status"
              className={cn(
                'pointer-events-auto flex w-full items-start gap-3 rounded-2xl border bg-card p-3.5 text-sm text-card-foreground yukseltilmis-golge transition-all duration-150',
                oge.tur === 'basari' && 'border-success/35',
                oge.tur === 'hata' && 'border-danger/35',
                oge.tur === 'uyari' && 'border-warning/40',
                oge.tur === 'bilgi' && 'border-info/35',
              )}
            >
              <span className="mt-0.5">{ikon}</span>
              <p className="min-w-0 flex-1 text-sm font-medium leading-snug text-foreground">
                {oge.mesaj}
              </p>
              <button
                type="button"
                onClick={() => kapat(oge.id)}
                aria-label="Bildirimi kapat"
                className="-m-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastBaglami.Provider>
  );
}

/**
 * Herhangi bir bileşenden Toast bildirimi tetiklemek için özel hook.
 * Ne yapar: `basari`, `hata`, `uyari` ve `bilgi` kısayollarını döndürür.
 * Neye bağlı: ToastSaglayici içine sarılmış bir bileşen ağacına.
 * Nasıl çalışır: Sağlayıcı dışında çağrılırsa sessiz güvenli yedek (no-op) döndürerek testleri kırmaz.
 */
export function useToast(): ToastBaglamDegeri {
  const baglam = React.useContext(ToastBaglami);
  if (!baglam) {
    const bos = (): void => undefined;
    return {
      toastGoster: bos,
      basari: bos,
      hata: bos,
      uyari: bos,
      bilgi: bos,
    };
  }
  return baglam;
}
