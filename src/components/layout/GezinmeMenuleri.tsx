import type * as React from 'react';
import { NavLink } from 'react-router-dom';
import { Ikon } from '@/components/common/DurumVeBaslik';
import { cn, Badge } from '@/components/ui/TemelOge';
import { ANA_MENU_OGELERI, ROTALAR, UYGULAMA_BILGISI, HIZLI_ISLEM_OGELERI } from '@/core/sabitler';
import { Plus, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { METINLER } from '@/core/metinler';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/Pencereler';
import type { HizliIslemOgesi } from '@/core/tipler';

/**
 * Mobil ekranlarda ekranın altında sabit duran ana gezinme çubuğu.
 * Ne yapar: Ana Sayfa, Garajım, Kayıtlar ve Raporlar arasında tek dokunuşla geçiş sağlar.
 * Neye bağlı: react-router-dom (NavLink), ANA_MENU_OGELERI ve Ikon bileşenine.
 * Nasıl çalışır: Yalnızca `md` altı ekranlarda görünür; her öğe en az 48 px dokunma alanı sunar.
 */
export function AltMenu(): React.ReactElement {
  return (
    <nav
      aria-label="Ana gezinme"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-md md:hidden pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4 px-1.5 py-1.5">
        {ANA_MENU_OGELERI.map((oge) => (
          <li key={oge.yol} className="min-w-0">
            <NavLink
              to={oge.yol}
              end={oge.yol === ROTALAR.anaSayfa}
              className={({ isActive }) =>
                cn(
                  'flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isActive
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                )
              }
            >
              <Ikon ad={oge.ikon} className="h-5 w-5 shrink-0" />
              <span className="truncate max-w-full">{oge.etiket}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export interface YanMenuProps {
  onHizliEkleAc: () => void;
}

/**
 * Geniş ekranlar (tablet ve masaüstü) için sabit sol yan gezinme menüsü.
 * Ne yapar: Uygulama logosu, ana sayfalar, hızlı `+` kayıt düğmesi ve Ayarlar erişimini sunar.
 * Neye bağlı: react-router-dom, ANA_MENU_OGELERI, UYGULAMA_BILGISI ve onHizliEkleAc geri çağırımına.
 * Nasıl çalışır: `md` ve üzeri ekranlarda görünür; aktif sayfayı tek vurgu rengiyle belirginleştirir.
 */
export function YanMenu({ onHizliEkleAc }: YanMenuProps): React.ReactElement {
  return (
    <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:border-r md:border-border md:bg-card md:sticky md:top-0 md:h-dvh">
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
          <Ikon ad="car" className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-base font-bold tracking-tight text-foreground">
            {UYGULAMA_BILGISI.ad}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {UYGULAMA_BILGISI.altBaslik}
          </p>
        </div>
      </div>

      <div className="px-4 pb-4">
        <Button
          size="lg"
          className="w-full justify-center shadow-sm"
          onClick={onHizliEkleAc}
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          <span>{METINLER.genel.hizliIslemBaslik}</span>
        </Button>
      </div>

      <nav aria-label="Ana gezinme" className="flex-1 px-3 py-1">
        <ul className="space-y-1">
          {ANA_MENU_OGELERI.map((oge) => (
            <li key={oge.yol}>
              <NavLink
                to={oge.yol}
                end={oge.yol === ROTALAR.anaSayfa}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isActive
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )
                }
              >
                <Ikon ad={oge.ikon} className="h-5 w-5 shrink-0" />
                <span className="truncate">{oge.etiket}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-border p-3">
        <NavLink
          to={ROTALAR.ayarlar}
          className={({ isActive }) =>
            cn(
              'flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              isActive
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
            )
          }
        >
          <Ikon ad="settings" className="h-5 w-5 shrink-0" />
          <span>{METINLER.ayarlar.baslik}</span>
        </NavLink>
      </div>
    </aside>
  );
}

export interface HizliEkleDugmesiProps {
  onClick: () => void;
}

/**
 * Her sayfada her zaman erişilebilir olan büyük yüzen `+` düğmesi.
 * Ne yapar: Hızlı İşlem Menüsü'nü tek dokunuşla açar.
 * Neye bağlı: lucide-react (Plus), METINLER.genel.hizliEkleEtiket ve onClick geri çağırımına.
 * Nasıl çalışır: 56×56 px dokunma alanıyla mobilde alt menünün üstünde, masaüstünde sağ altta sabit durur.
 */
export function HizliEkleDugmesi({
  onClick,
}: HizliEkleDugmesiProps): React.ReactElement {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={METINLER.genel.hizliEkleEtiket}
      title={METINLER.genel.hizliIslemBaslik}
      className="fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer md:right-7 md:bottom-7"
    >
      <Plus className="h-7 w-7" strokeWidth={2.4} aria-hidden="true" />
    </button>
  );
}

export interface HizliIslemMenusuProps {
  acik: boolean;
  onAcikDegis: (acik: boolean) => void;
  aracVarMi: boolean;
  onAracEkleSec: () => void;
  onYakitEkleSec: () => void;
  onMasrafEkleSec: () => void;
  onHatirlatmaEkleSec: () => void;
}

/**
 * Büyük `+` düğmesine basıldığında açılan Hızlı İşlem Menüsü çekmecesi.
 * Ne yapar: Yakıt, Masraf, Hatırlatma ve Yeni Araç ekleme işlemlerine tek dokunuşla erişim sağlar.
 * Neye bağlı: HIZLI_ISLEM_OGELERI, Dialog, Ikon ve Badge bileşenlerine.
 * Nasıl çalışır: Henüz araç yoksa yakıt/masraf/hatırlatma öğelerini bilgilendirici şekilde pasif tutar.
 */
export function HizliIslemMenusu({
  acik,
  onAcikDegis,
  aracVarMi,
  onAracEkleSec,
  onYakitEkleSec,
  onMasrafEkleSec,
  onHatirlatmaEkleSec,
}: HizliIslemMenusuProps): React.ReactElement {
  const islemSecildi = (oge: HizliIslemOgesi): void => {
    const aracGerektirir = oge.id !== 'arac_ekle';
    if (!oge.aktif || (aracGerektirir && !aracVarMi)) {
      return;
    }
    onAcikDegis(false);
    switch (oge.id) {
      case 'arac_ekle':
        onAracEkleSec();
        break;
      case 'yakit_ekle':
        onYakitEkleSec();
        break;
      case 'masraf_ekle':
        onMasrafEkleSec();
        break;
      case 'hatirlatma_ekle':
        onHatirlatmaEkleSec();
        break;
    }
  };

  return (
    <Dialog open={acik} onOpenChange={onAcikDegis}>
      <DialogContent altCekmece>
        <DialogHeader>
          <DialogTitle>{METINLER.genel.hizliIslemBaslik}</DialogTitle>
          <DialogDescription>
            {aracVarMi
              ? METINLER.genel.hizliIslemAciklama
              : METINLER.genel.onceAracEkleyin}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex flex-col gap-2.5">
          {HIZLI_ISLEM_OGELERI.map((oge) => {
            const aracGerektirir = oge.id !== 'arac_ekle';
            const kullanilabilir = oge.aktif && (!aracGerektirir || aracVarMi);
            return (
              <button
                key={oge.id}
                type="button"
                disabled={!kullanilabilir}
                onClick={() => islemSecildi(oge)}
                className={cn(
                  'flex min-h-16 w-full items-center gap-3.5 rounded-2xl border border-border p-3.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  kullanilabilir
                    ? 'bg-card hover:bg-secondary/70 cursor-pointer'
                    : 'bg-muted/50 opacity-65 cursor-not-allowed',
                )}
              >
                <div
                  className={cn(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                    kullanilabilir
                      ? 'bg-accent text-accent-foreground'
                      : 'bg-secondary text-muted-foreground',
                  )}
                >
                  <Ikon ad={oge.ikon} className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {oge.baslik}
                    </span>
                    {!aracVarMi && aracGerektirir && (
                      <Badge variant="muted">Önce araç ekleyin</Badge>
                    )}
                    {oge.rozet && <Badge variant="muted">{oge.rozet}</Badge>}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                    {oge.aciklama}
                  </p>
                </div>

                {kullanilabilir && (
                  <ChevronRight
                    className="h-5 w-5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
