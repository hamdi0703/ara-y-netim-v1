import * as React from 'react';
import { Info } from 'lucide-react';
import { cn } from '@/components/ui/TemelOge';

export interface BilgiIpucuProps {
  baslik?: string;
  metin: string;
  etiket?: string;
  hiza?: 'sol' | 'sag' | 'orta';
  className?: string;
}

/**
 * Karmaşık terim ve hesaplamaların yanında açıklayıcı bilgi kutusu açan (i) simgesi bileşeni.
 * Ne yapar: Dokunma, tıklama veya klavye ile kısa Türkçe açıklama kutusu gösterir.
 * Neye bağlı: lucide-react (Info) ve cn yardımcısına.
 * Nasıl çalışır: Dışarı tıklanınca veya Escape basılınca kapanır; 360 px mobilde ekran dışına taşmaz.
 */
export function BilgiIpucu({
  baslik,
  metin,
  etiket = 'Bilgi açıklaması',
  hiza = 'orta',
  className,
}: BilgiIpucuProps): React.ReactElement {
  const [acik, setAcik] = React.useState(false);
  const kapsayiciRef = React.useRef<HTMLSpanElement>(null);
  const ipucuId = React.useId();

  React.useEffect(() => {
    if (!acik) {
      return undefined;
    }
    const disariTiklandi = (olay: MouseEvent): void => {
      if (
        kapsayiciRef.current &&
        !kapsayiciRef.current.contains(olay.target as Node)
      ) {
        setAcik(false);
      }
    };
    const tusBasildi = (olay: KeyboardEvent): void => {
      if (olay.key === 'Escape') {
        setAcik(false);
      }
    };
    document.addEventListener('mousedown', disariTiklandi);
    document.addEventListener('keydown', tusBasildi);
    return () => {
      document.removeEventListener('mousedown', disariTiklandi);
      document.removeEventListener('keydown', tusBasildi);
    };
  }, [acik]);

  return (
    <span
      ref={kapsayiciRef}
      className={cn('relative inline-flex items-center', className)}
    >
      <button
        type="button"
        aria-label={etiket}
        aria-expanded={acik}
        aria-controls={ipucuId}
        onClick={(olay) => {
          olay.stopPropagation();
          setAcik((onceki) => !onceki);
        }}
        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {acik && (
        <div
          id={ipucuId}
          role="tooltip"
          className={cn(
            'absolute top-full z-40 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-popover p-3.5 text-left text-xs text-popover-foreground yukseltilmis-golge',
            hiza === 'sol' && 'left-0',
            hiza === 'sag' && 'right-0',
            hiza === 'orta' && 'left-1/2 -translate-x-1/2',
          )}
        >
          {baslik && (
            <p className="mb-1 font-semibold text-foreground">{baslik}</p>
          )}
          <p className="leading-relaxed text-muted-foreground">{metin}</p>
        </div>
      )}
    </span>
  );
}
