import type * as React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronRight,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  Sun,
} from 'lucide-react';
import { aracTamAdiOlustur } from '@/calc/genelHesaplar';
import { Ikon } from '@/components/common/DurumVeBaslik';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Pencereler';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { Badge, cn } from '@/components/ui/TemelOge';
import { METINLER } from '@/core/metinler';
import {
  ANA_MENU_OGELERI,
  HIZLI_ISLEM_OGELERI,
  ROTALAR,
  UYGULAMA_BILGISI,
} from '@/core/sabitler';
import type { Arac, HizliIslemOgesi } from '@/core/tipler';
import { useTema } from '@/features/tema/TemaSaglayici';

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
  daraltildi: boolean;
  onDaraltDegistir: () => void;
  onHizliEkleAc: () => void;
}

/**
 * Geniş ekranlar (tablet ve masaüstü) için daraltılabilir sol yan gezinme menüsü.
 * Ne yapar: Uygulama logosu, daralt/genişlet düğmesi, hızlı `+` kayıt düğmesi, ana modüller ve Ayarlar erişimini sunar.
 * Neye bağlı: react-router-dom, ANA_MENU_OGELERI, UYGULAMA_BILGISI ve daraltma durumuna.
 * Nasıl çalışır: `daraltildi` açıkken yalnızca ikonları yüksek kontrastla gösterir; genişken tam etiketleri sunar.
 */
export function YanMenu({
  daraltildi,
  onDaraltDegistir,
  onHizliEkleAc,
}: YanMenuProps): React.ReactElement {
  return (
    <aside
      aria-label="Sol yan menü"
      className={cn(
        'hidden md:flex md:shrink-0 md:flex-col md:border-r md:border-border md:bg-card md:sticky md:top-0 md:h-dvh transition-[width] duration-200',
        daraltildi ? 'md:w-[76px]' : 'md:w-64',
      )}
    >
      <div
        className={cn(
          'flex h-16 items-center border-b border-border/80',
          daraltildi ? 'justify-center px-2' : 'justify-between gap-2 px-4',
        )}
      >
        <Link
          to={ROTALAR.anaSayfa}
          className={cn(
            'flex items-center gap-3 min-w-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            daraltildi && 'justify-center',
          )}
          title={UYGULAMA_BILGISI.ad}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <Ikon ad="car" className="h-5 w-5" />
          </div>
          {!daraltildi && (
            <div className="min-w-0">
              <p className="truncate text-base font-bold tracking-tight text-foreground">
                {UYGULAMA_BILGISI.ad}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {UYGULAMA_BILGISI.altBaslik}
              </p>
            </div>
          )}
        </Link>

        {!daraltildi && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onDaraltDegistir}
            aria-label="Sol menüyü daralt"
            title="Menüyü daralt"
            className="h-9 w-9 shrink-0 text-muted-foreground"
          >
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>

      <div className={cn('p-3', daraltildi && 'flex justify-center')}>
        <Button
          size={daraltildi ? 'icon' : 'default'}
          className={cn('shadow-xs', !daraltildi && 'w-full justify-center')}
          onClick={onHizliEkleAc}
          aria-label={METINLER.genel.hizliIslemBaslik}
          title={METINLER.genel.hizliIslemBaslik}
        >
          <Plus className="h-5 w-5 shrink-0" aria-hidden="true" />
          {!daraltildi && <span>{METINLER.genel.hizliIslemBaslik}</span>}
        </Button>
      </div>

      <nav aria-label="Ana gezinme" className="flex-1 px-2.5 py-1">
        <ul className="space-y-1">
          {ANA_MENU_OGELERI.map((oge) => (
            <li key={oge.yol}>
              <NavLink
                to={oge.yol}
                end={oge.yol === ROTALAR.anaSayfa}
                title={daraltildi ? oge.etiket : undefined}
                aria-label={oge.etiket}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 items-center rounded-xl text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    daraltildi ? 'justify-center px-2' : 'gap-3 px-3.5 py-2.5',
                    isActive
                      ? 'bg-accent text-accent-foreground shadow-2xs'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )
                }
              >
                <Ikon ad={oge.ikon} className="h-5 w-5 shrink-0" />
                {!daraltildi && <span className="truncate">{oge.etiket}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-border/80 p-2.5 space-y-1">
        {daraltildi && (
          <button
            type="button"
            onClick={onDaraltDegistir}
            aria-label="Sol menüyü genişlet"
            title="Menüyü genişlet"
            className="flex min-h-11 w-full items-center justify-center rounded-xl text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            <PanelLeftOpen className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <NavLink
          to={ROTALAR.ayarlar}
          title={daraltildi ? METINLER.ayarlar.baslik : undefined}
          aria-label={METINLER.ayarlar.baslik}
          className={({ isActive }) =>
            cn(
              'flex min-h-11 items-center rounded-xl text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              daraltildi ? 'justify-center px-2' : 'gap-3 px-3.5 py-2.5',
              isActive
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
            )
          }
        >
          <Ikon ad="settings" className="h-5 w-5 shrink-0" />
          {!daraltildi && <span>{METINLER.ayarlar.baslik}</span>}
        </NavLink>
      </div>
    </aside>
  );
}

export interface UstBarProps {
  araclar: Arac[];
  aktifAracId: number | null;
  onAktifAracDegis: (aracId: number) => void;
  onHizliEkleAc: () => void;
}

/**
 * Mevcut rotaya göre üst bar bölüm başlığını belirler.
 * Ne yapar: URL yolunu kullanıcı dostu Türkçe sayfa adına çevirir.
 * Neye bağlı: ROTALAR ve METINLER sabitlerine.
 * Nasıl çalışır: Eşleşen rota önekine göre başlık döndürür.
 */
function aktifSayfaBasligiGetir(pathname: string): string {
  if (pathname === ROTALAR.anaSayfa) {
    return METINLER.anaSayfa.baslik;
  }
  if (pathname === ROTALAR.garajim) {
    return METINLER.garajim.baslik;
  }
  if (pathname.startsWith(`${ROTALAR.garajim}/`)) {
    return 'Araç Detayı';
  }
  if (pathname === ROTALAR.kayitlar) {
    return METINLER.kayitlar.baslik;
  }
  if (pathname === ROTALAR.raporlar) {
    return METINLER.raporlar.baslik;
  }
  if (pathname === ROTALAR.ayarlar) {
    return METINLER.ayarlar.baslik;
  }
  return UYGULAMA_BILGISI.ad;
}

/**
 * Tüm sayfalarda üstte sabit duran modern dashboard üst çubuğu.
 * Ne yapar: Sayfa başlığını, hızlı aktif araç seçiciyi, tek tıkla tema geçişini ve Ayarlar erişimini sunar.
 * Neye bağlı: react-router-dom (useLocation), useTema ve aktif araç listesine.
 * Nasıl çalışır: Masaüstünde geniş bilgi barı, mobilde 360 px uyumlu kompakt üst bar olarak yerleşir.
 */
export function UstBar({
  araclar,
  aktifAracId,
  onAktifAracDegis,
  onHizliEkleAc,
}: UstBarProps): React.ReactElement {
  const { pathname } = useLocation();
  const { etkinTema, temaModuAyarla } = useTema();
  const sayfaBasligi = aktifSayfaBasligiGetir(pathname);

  const temaDegistir = (): void => {
    temaModuAyarla(etkinTema === 'koyu' ? 'acik' : 'koyu');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            to={ROTALAR.anaSayfa}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs md:hidden"
            aria-label={UYGULAMA_BILGISI.ad}
          >
            <Ikon ad="car" className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold tracking-tight text-foreground sm:text-base">
              {sayfaBasligi}
            </p>
            <p className="hidden truncate text-[11px] text-muted-foreground sm:block">
              {UYGULAMA_BILGISI.ad} · Yerel & Çevrimdışı Araç Yönetimi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {araclar.length > 0 && (
            <div className="hidden sm:block w-48 lg:w-56">
              <Select
                value={aktifAracId ? String(aktifAracId) : ''}
                onValueChange={(deger) => onAktifAracDegis(Number(deger))}
              >
                <SelectTrigger
                  aria-label="Aktif aracı değiştir"
                  className="min-h-10 h-10 bg-secondary/50 border-border/80 text-xs font-semibold"
                >
                  <SelectValue placeholder="Araç seçin" />
                </SelectTrigger>
                <SelectContent>
                  {araclar.map((arac) => (
                    <SelectItem key={arac.id} value={String(arac.id)}>
                      {aracTamAdiOlustur(arac)}
                      {arac.plaka ? ` · ${arac.plaka}` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <Button
            variant="outline"
            size="icon"
            onClick={temaDegistir}
            aria-label={
              etkinTema === 'koyu' ? 'Açık temaya geç' : 'Koyu temaya geç'
            }
            title={etkinTema === 'koyu' ? 'Açık tema' : 'Koyu tema'}
            className="h-10 w-10"
          >
            {etkinTema === 'koyu' ? (
              <Sun className="h-4 w-4 text-warning" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            )}
          </Button>

          <Button
            asChild
            variant="outline"
            size="icon"
            className="h-10 w-10 md:hidden"
            aria-label={METINLER.genel.ayarlarAc}
            title={METINLER.ayarlar.baslik}
          >
            <Link to={ROTALAR.ayarlar}>
              <Settings className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>

          <Button
            size="sm"
            onClick={onHizliEkleAc}
            className="hidden sm:inline-flex min-h-10 h-10 px-3.5"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Hızlı Ekle</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

export interface HizliEkleDugmesiProps {
  onClick: () => void;
}

/**
 * Her sayfada her zaman erişilebilir olan büyük yüzen `+` düğmesi (mobil odaklı).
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
      className="fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground yukseltilmis-golge transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer md:hidden"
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
