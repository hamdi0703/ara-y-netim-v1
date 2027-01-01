import type * as React from 'react';
import { Bell, Car, ChartColumn, FileText, Fuel, Home, Settings, ShieldCheck, Wrench, AlertCircle } from 'lucide-react';
import type { IkonAnahtari } from '@/core/tipler';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/components/ui/TemelOge';
import { METINLER } from '@/core/metinler';

export interface IkonProps {
  ad: IkonAnahtari;
  className?: string;
}

/**
 * Uygulama sabitlerinde tanımlı ikon anahtarlarını ilgili Lucide ikonuna dönüştürür.
 * Ne yapar: Menü, hızlı işlem ve modül kartlarında kullanılan Lucide ikonlarını tek yerden eşler.
 * Neye bağlı: lucide-react ve src/core/tipler.ts içindeki IkonAnahtari tipine.
 * Nasıl çalışır: Switch eşlemesiyle karşılık gelen SVG bileşenini `aria-hidden="true"` ile döndürür.
 */
export function Ikon({ ad, className = 'h-5 w-5' }: IkonProps): React.ReactElement {
  switch (ad) {
    case 'home':
      return <Home className={className} aria-hidden="true" />;
    case 'car':
      return <Car className={className} aria-hidden="true" />;
    case 'fuel':
      return <Fuel className={className} aria-hidden="true" />;
    case 'wrench':
      return <Wrench className={className} aria-hidden="true" />;
    case 'bell':
      return <Bell className={className} aria-hidden="true" />;
    case 'chart':
      return <ChartColumn className={className} aria-hidden="true" />;
    case 'file':
      return <FileText className={className} aria-hidden="true" />;
    case 'settings':
      return <Settings className={className} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={className} aria-hidden="true" />;
  }
}

export interface BosDurumProps {
  ikon: IkonAnahtari;
  baslik: string;
  aciklama: string;
  aksiyonMetni?: string;
  onAksiyon?: () => void;
  className?: string;
}

/**
 * Veri bulunmayan listeler ve henüz doldurulmamış modüller için ortak boş durum kartı.
 * Ne yapar: İkon, kısa başlık, açıklayıcı metin ve isteğe bağlı yönlendirici düğme gösterir.
 * Neye bağlı: Card, Button ve Ikon bileşenlerine.
 * Nasıl çalışır: Ortalanmış ferah yerleşimle kullanıcıyı bir sonraki adıma yönlendirir.
 */
export function BosDurum({
  ikon,
  baslik,
  aciklama,
  aksiyonMetni,
  onAksiyon,
  className,
}: BosDurumProps): React.ReactElement {
  return (
    <Card className={cn('border-dashed', className)}>
      <CardContent className="flex flex-col items-center justify-center gap-4 px-6 py-10 text-center sm:py-12">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <Ikon ad={ikon} className="h-7 w-7" />
        </div>
        <div className="max-w-sm space-y-1.5">
          <h2 className="text-base font-semibold text-foreground">{baslik}</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{aciklama}</p>
        </div>
        {aksiyonMetni && onAksiyon && (
          <Button onClick={onAksiyon} className="mt-1">
            {aksiyonMetni}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export interface YuklemeDurumuProps {
  kartSayisi?: number;
  etiket?: string;
}

/**
 * Asenkron veritabanı sorguları sırasında gösterilen iskelet yükleme bileşeni.
 * Ne yapar: İçerik yüklenirken sayfa sıçramasını azaltan sade iskelet kartları gösterir.
 * Neye bağlı: Card bileşeni ve METINLER.genel.yukleniyor sabitine.
 * Nasıl çalışır: Belirtilen adette animasyonlu yer tutucu kart üretir ve ekran okuyucu için durum metni sunar.
 */
export function YuklemeDurumu({
  kartSayisi = 2,
  etiket = METINLER.genel.yukleniyor,
}: YuklemeDurumuProps): React.ReactElement {
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
    >
      <span className="sr-only">{etiket}</span>
      {Array.from({ length: kartSayisi }).map((_, indeks) => (
        <Card key={indeks} aria-hidden="true">
          <CardContent className="space-y-4 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="h-5 w-36 animate-pulse rounded-lg bg-muted" />
              <div className="h-6 w-16 animate-pulse rounded-full bg-muted" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-28 animate-pulse rounded-lg bg-muted" />
              <div className="h-4 w-44 animate-pulse rounded-lg bg-muted" />
            </div>
            <div className="h-10 w-full animate-pulse rounded-xl bg-muted" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export interface HataDurumuProps {
  mesaj?: string;
  onTekrarDene?: () => void;
}

/**
 * Veri okuma veya işlem hatası oluştuğunda gösterilen ortak hata kartı.
 * Ne yapar: Hata mesajını net biçimde bildirir ve isteğe bağlı yeniden deneme düğmesi sunar.
 * Neye bağlı: lucide-react (AlertCircle), Card, Button ve METINLER sabitlerine.
 * Nasıl çalışır: `role="alert"` ile ekran okuyucuları bilgilendirir ve kurtarma aksiyonunu tetikler.
 */
export function HataDurumu({
  mesaj = METINLER.genel.beklenmeyenHata,
  onTekrarDene,
}: HataDurumuProps): React.ReactElement {
  return (
    <Card role="alert" className="border-destructive/40">
      <CardContent className="flex flex-col items-center justify-center gap-3 px-6 py-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="max-w-md text-sm font-medium text-foreground">{mesaj}</p>
        {onTekrarDene && (
          <Button variant="outline" onClick={onTekrarDene}>
            {METINLER.genel.tekrarDene}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export interface SayfaBaslikProps {
  baslik: string;
  altBaslik?: string;
  aksiyon?: React.ReactNode;
  className?: string;
}

/**
 * Sayfa üst başlık ve aksiyon alanı bileşeni.
 * Ne yapar: Sayfa başlığını, kısa açıklamasını ve sağdaki ana aksiyonu dar ekranlarda taşmadan hizalar.
 * Neye bağlı: cn yardımcısına.
 * Nasıl çalışır: 360 px genişlikte güvenli kırılma (`flex-wrap`, `min-w-0`) uygular.
 */
export function SayfaBaslik({
  baslik,
  altBaslik,
  aksiyon,
  className,
}: SayfaBaslikProps): React.ReactElement {
  return (
    <header
      className={cn(
        'flex flex-wrap items-start justify-between gap-3 pb-2',
        className,
      )}
    >
      <div className="min-w-0 flex-1 space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {baslik}
        </h1>
        {altBaslik && (
          <p className="text-sm text-muted-foreground leading-relaxed">
            {altBaslik}
          </p>
        )}
      </div>
      {aksiyon && <div className="shrink-0">{aksiyon}</div>}
    </header>
  );
}
