import type * as React from 'react';
import { Label, cn } from '@/components/ui/TemelOge';
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/Pencereler';
import { Button } from '@/components/ui/Button';
import { METINLER } from '@/core/metinler';

export interface FormAlaniProps {
  id: string;
  etiket: string;
  zorunlu?: boolean;
  yardimMetni?: string;
  hataMesaji?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Etiket, girdi kontrolü, yardımcı metin ve doğrulama hatasını saran ortak form alanı.
 * Ne yapar: Tüm formlarda tutarlı boşluk, erişilebilir etiketleme ve hata gösterimi sağlar.
 * Neye bağlı: Label bileşeni ve cn yardımcısına.
 * Nasıl çalışır: Hata mesajı varsa `role="alert"` ile vurgulu gösterir, yoksa yardımcı metni sunar.
 */
export function FormAlani({
  id,
  etiket,
  zorunlu = false,
  yardimMetni,
  hataMesaji,
  className,
  children,
}: FormAlaniProps): React.ReactElement {
  return (
    <div className={cn('flex flex-col gap-1.5 min-w-0', className)}>
      <Label htmlFor={id} className="flex items-center gap-1">
        <span>{etiket}</span>
        {zorunlu && (
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        )}
      </Label>
      {children}
      {hataMesaji ? (
        <p id={`${id}-hata`} role="alert" className="text-xs font-medium text-destructive">
          {hataMesaji}
        </p>
      ) : yardimMetni ? (
        <p id={`${id}-yardim`} className="text-xs text-muted-foreground">
          {yardimMetni}
        </p>
      ) : null}
    </div>
  );
}

export interface OnayPenceresiProps {
  acik: boolean;
  onAcikDegis: (acik: boolean) => void;
  baslik: string;
  aciklama: string;
  onayMetni?: string;
  iptalMetni?: string;
  tehlikeli?: boolean;
  yukleniyor?: boolean;
  yukleniyorMetni?: string;
  onOnayla: () => void | Promise<void>;
  children?: React.ReactNode;
}

/**
 * Kritik ve geri alınamaz işlemler için ortak onay penceresi bileşeni.
 * Ne yapar: Başlık, açıklama, isteğe bağlı özet içeriği ve iptal/onay düğmeleriyle kullanıcı onayı alır.
 * Neye bağlı: AlertDialog, Button ve METINLER sabitlerine.
 * Nasıl çalışır: Onaylandığında `onOnayla` fonksiyonunu çağırır ve yükleme süresince çift tıklamayı engeller.
 */
export function OnayPenceresi({
  acik,
  onAcikDegis,
  baslik,
  aciklama,
  onayMetni = METINLER.genel.sil,
  iptalMetni = METINLER.genel.iptal,
  tehlikeli = false,
  yukleniyor = false,
  yukleniyorMetni = METINLER.garajim.siliniyor,
  onOnayla,
  children,
}: OnayPenceresiProps): React.ReactElement {
  return (
    <AlertDialog open={acik} onOpenChange={onAcikDegis}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{baslik}</AlertDialogTitle>
          <AlertDialogDescription>{aciklama}</AlertDialogDescription>
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={yukleniyor}>{iptalMetni}</AlertDialogCancel>
          <Button
            variant={tehlikeli ? 'destructive' : 'default'}
            disabled={yukleniyor}
            onClick={() => {
              void onOnayla();
            }}
          >
            {yukleniyor ? yukleniyorMetni : onayMetni}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
