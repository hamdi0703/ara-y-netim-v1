import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { METINLER } from '@/core/metinler';
import { cn } from '@/components/ui/TemelOge';
import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog';
import { buttonVariants } from '@/components/ui/Button';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

/**
 * Pencere arka plan karartma katmanı.
 * Ne yapar: Açık modal veya mobil çekmece arkasını hafif bulanıklıkla karartır.
 * Neye bağlı: @radix-ui/react-dialog ve cn yardımcısına.
 * Nasıl çalışır: Tüm görünümü kaplar ve dış tıklamayla pencerenin kapanmasını destekler.
 */
export const DialogOverlay = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] transition-opacity duration-150',
      className,
    )}
    {...props}
  />
));
DialogOverlay.displayName = 'DialogOverlay';

export interface DialogContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  altCekmece?: boolean;
}

/**
 * Mobil dostu modal / alt çekmece pencere gövdesi.
 * Ne yapar: Küçük ekranlarda alt çekmece, geniş ekranlarda ortalanmış yuvarlak pencere sunar.
 * Neye bağlı: @radix-ui/react-dialog, DialogOverlay, METINLER ve cn yardımcısına.
 * Nasıl çalışır: Odak tuzağı ve Escape tuşu kapatması sağlar; 44 px kapatma düğmesi içerir.
 */
export const DialogContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(({ className, children, altCekmece = true, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        'fixed z-50 grid w-full max-h-[90dvh] overflow-y-auto border border-border bg-card p-5 sm:p-6 shadow-xl focus:outline-none',
        altCekmece
          ? 'inset-x-0 bottom-0 rounded-t-3xl sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl'
          : 'top-1/2 left-1/2 max-w-[calc(100%-2rem)] sm:max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl',
        className,
      )}
      {...props}
    >
      {children}
      <DialogPrimitive.Close
        className="absolute top-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        aria-label={METINLER.genel.kapat}
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
DialogContent.displayName = 'DialogContent';

/**
 * Pencere üst başlık kapsayıcısı.
 * Ne yapar: Başlık ve açıklamayı kapatma düğmesiyle çakışmayacak şekilde hizalar.
 * Neye bağlı: cn yardımcısına.
 * Nasıl çalışır: Sağ boşluk bırakarak dikey hizalama uygular.
 */
export function DialogHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.ReactElement {
  return (
    <div
      className={cn('flex flex-col gap-1.5 pr-10 text-left', className)}
      {...props}
    />
  );
}

/**
 * Pencere başlık metni bileşeni.
 * Ne yapar: Ekran okuyucularla uyumlu pencere başlığını gösterir.
 * Neye bağlı: @radix-ui/react-dialog ve cn yardımcısına.
 * Nasıl çalışır: Radix DialogTitle üzerine tipografi uygular.
 */
export const DialogTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn('text-lg font-semibold tracking-tight text-foreground', className)}
    {...props}
  />
));
DialogTitle.displayName = 'DialogTitle';

/**
 * Pencere açıklama metni bileşeni.
 * Ne yapar: Pencerenin amacını özetleyen ikincil metni gösterir.
 * Neye bağlı: @radix-ui/react-dialog ve cn yardımcısına.
 * Nasıl çalışır: Radix DialogDescription ile erişilebilir açıklama bağlar.
 */
export const DialogDescription = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn('text-sm text-muted-foreground leading-relaxed', className)}
    {...props}
  />
));
DialogDescription.displayName = 'DialogDescription';

/**
 * Pencere alt düğme satırı bileşeni.
 * Ne yapar: Kaydet ve İptal gibi aksiyon düğmelerini mobil ve masaüstünde düzenli yerleştirir.
 * Neye bağlı: cn yardımcısına.
 * Nasıl çalışır: Küçük ekranda tam genişlikli dikey, geniş ekranda sağa yaslı yatay dizilim uygular.
 */
export function DialogFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.ReactElement {
  return (
    <div
      className={cn(
        'mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end',
        className,
      )}
      {...props}
    />
  );
}

export const AlertDialog = AlertDialogPrimitive.Root;
export const AlertDialogTrigger = AlertDialogPrimitive.Trigger;

/**
 * Onay penceresi arka plan karartma katmanı.
 * Ne yapar: Kritik onay sırasında arka plan etkileşimini engeller.
 * Neye bağlı: @radix-ui/react-alert-dialog ve cn yardımcısına.
 * Nasıl çalışır: Tam ekran yarı saydam katman oluşturur.
 */
export const AlertDialogOverlay = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] transition-opacity duration-150',
      className,
    )}
    {...props}
  />
));
AlertDialogOverlay.displayName = 'AlertDialogOverlay';

/**
 * Kritik onay penceresi gövdesi.
 * Ne yapar: Kullanıcıdan açık onay gerektiren işlemleri ortalanmış erişilebilir pencerede sunar.
 * Neye bağlı: @radix-ui/react-alert-dialog, AlertDialogOverlay ve cn yardımcısına.
 * Nasıl çalışır: Odak yönetimi yapar ve yanlışlıkla dışarı tıklamayla kapanmaz.
 */
export const AlertDialogContent = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Content>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Portal>
    <AlertDialogOverlay />
    <AlertDialogPrimitive.Content
      ref={ref}
      className={cn(
        'fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 rounded-2xl border border-border bg-card p-6 shadow-xl focus:outline-none',
        className,
      )}
      {...props}
    />
  </AlertDialogPrimitive.Portal>
));
AlertDialogContent.displayName = 'AlertDialogContent';

/**
 * Onay penceresi üst başlık kapsayıcısı.
 * Ne yapar: Başlık ve uyarı metnini hizalar.
 * Neye bağlı: cn yardımcısına.
 * Nasıl çalışır: Dikey boşluklu kapsayıcı döndürür.
 */
export function AlertDialogHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.ReactElement {
  return <div className={cn('flex flex-col gap-2 text-left', className)} {...props} />;
}

/**
 * Onay penceresi alt aksiyon satırı.
 * Ne yapar: Onayla ve İptal düğmelerini erişilebilir biçimde sıralar.
 * Neye bağlı: cn yardımcısına.
 * Nasıl çalışır: Mobilde üst üste, geniş ekranda yan yana dizer.
 */
export function AlertDialogFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.ReactElement {
  return (
    <div
      className={cn('flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end', className)}
      {...props}
    />
  );
}

/**
 * Onay penceresi başlık bileşeni.
 * Ne yapar: Onay sorusunu belirgin tipografiyle gösterir.
 * Neye bağlı: @radix-ui/react-alert-dialog ve cn yardımcısına.
 * Nasıl çalışır: Erişilebilir başlık etiketi üretir.
 */
export const AlertDialogTitle = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Title
    ref={ref}
    className={cn('text-lg font-semibold tracking-tight text-foreground', className)}
    {...props}
  />
));
AlertDialogTitle.displayName = 'AlertDialogTitle';

/**
 * Onay penceresi açıklama bileşeni.
 * Ne yapar: İşlemin etkilerini açıklayan uyarı metnini sunar.
 * Neye bağlı: @radix-ui/react-alert-dialog ve cn yardımcısına.
 * Nasıl çalışır: Okunaklı satır yüksekliğiyle ikincil metin gösterir.
 */
export const AlertDialogDescription = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Description
    ref={ref}
    className={cn('text-sm text-muted-foreground leading-relaxed', className)}
    {...props}
  />
));
AlertDialogDescription.displayName = 'AlertDialogDescription';

/**
 * Onay penceresi birincil onay düğmesi.
 * Ne yapar: Onay işlemini başlatan stilize düğmeyi oluşturur.
 * Neye bağlı: @radix-ui/react-alert-dialog ve buttonVariants yardımcısına.
 * Nasıl çalışır: Varsayılan düğme varyantını veya istenen özel sınıfı uygular.
 */
export const AlertDialogAction = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Action>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Action>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Action
    ref={ref}
    className={cn(buttonVariants(), className)}
    {...props}
  />
));
AlertDialogAction.displayName = 'AlertDialogAction';

/**
 * Onay penceresi iptal düğmesi.
 * Ne yapar: İşlemden vazgeçip pencereyi kapatan düğmeyi oluşturur.
 * Neye bağlı: @radix-ui/react-alert-dialog ve buttonVariants yardımcısına.
 * Nasıl çalışır: Kenarlıklı ikincil düğme stili uygular.
 */
export const AlertDialogCancel = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Cancel>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Cancel>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Cancel
    ref={ref}
    className={cn(buttonVariants({ variant: 'outline' }), className)}
    {...props}
  />
));
AlertDialogCancel.displayName = 'AlertDialogCancel';
