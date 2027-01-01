import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { aracTamAdiOlustur, kmBicimlendir } from '@/calc/genelHesaplar';
import { bugunIsoTarih } from '@/calc/bicimlendir';
import { FormAlani } from '@/components/common/FormVeOnay';
import { Button } from '@/components/ui/Button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Pencereler';
import { Input } from '@/components/ui/TemelOge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { METINLER } from '@/core/metinler';
import { MASRAF_KATEGORILERI } from '@/core/sabitler';
import { masrafFormSemasi, type MasrafFormDegerleri } from '@/core/semalar';
import type { Arac, Masraf, MasrafKategorisi } from '@/core/tipler';
import { masrafEkle, masrafGuncelle } from '@/data/altKayitlarRepo';

export interface MasrafFormDialogProps {
  acik: boolean;
  onAcikDegis: (acik: boolean) => void;
  araclar: Arac[];
  varsayilanAracId?: number | null;
  duzenlenecekKayit?: Masraf | null;
  onBasarili?: () => void;
}

/**
 * Masraf kaydı ekleme ve düzenleme formu penceresi.
 * Ne yapar: Bakım, yağ, lastik, tamir, sigorta veya diğer masraf bilgilerini doğrular ve kaydeder.
 * Neye bağlı: src/core/semalar.ts, MASRAF_KATEGORILERI ve src/data/altKayitlarRepo.ts fonksiyonlarına.
 * Nasıl çalışır: Girilen km aracın güncel km'sinden büyükse veritabanı katmanında araç km'sini de yükseltir.
 */
export function MasrafFormDialog({
  acik,
  onAcikDegis,
  araclar,
  varsayilanAracId = null,
  duzenlenecekKayit = null,
  onBasarili,
}: MasrafFormDialogProps): React.ReactElement {
  const [kayitHatasi, setKayitHatasi] = React.useState<string | null>(null);
  const duzenlemeModu = Boolean(duzenlenecekKayit);
  const ilkAracId = varsayilanAracId ?? araclar[0]?.id ?? 0;

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<MasrafFormDegerleri>({
    resolver: zodResolver(masrafFormSemasi),
    defaultValues: {
      arac_id: ilkAracId,
      tarih: bugunIsoTarih(),
      km: 0,
      kategori: 'bakim',
      tutar: 0,
      not: '',
    },
  });

  const seciliAracId = watch('arac_id');
  const seciliArac = araclar.find((a) => a.id === seciliAracId);

  React.useEffect(() => {
    if (!acik) {
      return;
    }
    setKayitHatasi(null);
    if (duzenlenecekKayit) {
      reset({
        arac_id: duzenlenecekKayit.arac_id,
        tarih: duzenlenecekKayit.tarih,
        km: duzenlenecekKayit.km,
        kategori: duzenlenecekKayit.kategori,
        tutar: duzenlenecekKayit.tutar,
        not: duzenlenecekKayit.not,
      });
    } else {
      const hedefId = varsayilanAracId ?? araclar[0]?.id ?? 0;
      const hedefArac = araclar.find((a) => a.id === hedefId);
      reset({
        arac_id: hedefId,
        tarih: bugunIsoTarih(),
        km: hedefArac ? hedefArac.guncel_km : 0,
        kategori: 'bakim',
        tutar: Number.NaN,
        not: '',
      });
    }
  }, [acik, duzenlenecekKayit, varsayilanAracId, araclar, reset]);

  const formuGonder = handleSubmit(async (degerler) => {
    setKayitHatasi(null);
    try {
      if (duzenlenecekKayit) {
        await masrafGuncelle(duzenlenecekKayit.id, degerler);
      } else {
        await masrafEkle(degerler);
      }
      onAcikDegis(false);
      onBasarili?.();
    } catch (hata) {
      setKayitHatasi(
        hata instanceof Error ? hata.message : METINLER.genel.beklenmeyenHata,
      );
    }
  });

  return (
    <Dialog open={acik} onOpenChange={onAcikDegis}>
      <DialogContent altCekmece>
        <DialogHeader>
          <DialogTitle>
            {duzenlemeModu
              ? METINLER.kayitlar.masrafDuzenleBaslik
              : METINLER.kayitlar.masrafYeniBaslik}
          </DialogTitle>
          <DialogDescription>
            {METINLER.kayitlar.masrafFormAciklama}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={formuGonder} noValidate className="mt-4 space-y-4">
          <FormAlani
            id="masraf-arac"
            etiket="Araç"
            zorunlu
            hataMesaji={errors.arac_id?.message}
          >
            <Controller
              control={control}
              name="arac_id"
              render={({ field }) => (
                <Select
                  value={field.value ? String(field.value) : ''}
                  onValueChange={(deger) => field.onChange(Number(deger))}
                >
                  <SelectTrigger
                    id="masraf-arac"
                    aria-invalid={Boolean(errors.arac_id)}
                  >
                    <SelectValue placeholder="Araç seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {araclar.map((arac) => (
                      <SelectItem key={arac.id} value={String(arac.id)}>
                        {aracTamAdiOlustur(arac)}
                        {arac.plaka ? ` (${arac.plaka})` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormAlani>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormAlani
              id="masraf-kategori"
              etiket="Kategori"
              zorunlu
              hataMesaji={errors.kategori?.message}
            >
              <Controller
                control={control}
                name="kategori"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(deger) =>
                      field.onChange(deger as MasrafKategorisi)
                    }
                  >
                    <SelectTrigger
                      id="masraf-kategori"
                      aria-invalid={Boolean(errors.kategori)}
                    >
                      <SelectValue placeholder="Kategori seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {MASRAF_KATEGORILERI.map((kat) => (
                        <SelectItem key={kat.deger} value={kat.deger}>
                          {kat.etiket}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormAlani>

            <FormAlani
              id="masraf-tutar"
              etiket="Tutar (TL)"
              zorunlu
              hataMesaji={errors.tutar?.message}
            >
              <Input
                id="masraf-tutar"
                type="number"
                inputMode="decimal"
                step="0.01"
                min={0}
                placeholder="Örn. 3500,00"
                aria-invalid={Boolean(errors.tutar)}
                {...register('tutar', { valueAsNumber: true })}
              />
            </FormAlani>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormAlani
              id="masraf-tarih"
              etiket="Tarih"
              zorunlu
              hataMesaji={errors.tarih?.message}
            >
              <Input
                id="masraf-tarih"
                type="date"
                aria-invalid={Boolean(errors.tarih)}
                {...register('tarih')}
              />
            </FormAlani>

            <FormAlani
              id="masraf-km"
              etiket="Kilometre"
              zorunlu
              yardimMetni={
                seciliArac
                  ? `Aracın güncel km'si: ${kmBicimlendir(seciliArac.guncel_km)}`
                  : undefined
              }
              hataMesaji={errors.km?.message}
            >
              <Input
                id="masraf-km"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="Örn. 86500"
                aria-invalid={Boolean(errors.km)}
                {...register('km', { valueAsNumber: true })}
              />
            </FormAlani>
          </div>

          <FormAlani
            id="masraf-not"
            etiket="Not (İsteğe Bağlı)"
            hataMesaji={errors.not?.message}
          >
            <textarea
              id="masraf-not"
              rows={3}
              placeholder="Örn. 10.000 km periyodik bakım, filtre değişimi..."
              aria-invalid={Boolean(errors.not)}
              className="flex min-h-20 w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-[invalid=true]:border-destructive"
              {...register('not')}
            />
          </FormAlani>

          {kayitHatasi && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm font-medium text-destructive"
            >
              {kayitHatasi}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onAcikDegis(false)}
            >
              {METINLER.genel.iptal}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? METINLER.genel.kaydediliyor
                : duzenlemeModu
                  ? METINLER.genel.guncelle
                  : METINLER.genel.kaydet}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
