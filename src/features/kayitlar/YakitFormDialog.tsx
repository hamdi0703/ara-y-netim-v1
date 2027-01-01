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
import { yakitFormSemasi, type YakitFormDegerleri } from '@/core/semalar';
import type { Arac, YakitKaydi } from '@/core/tipler';
import { yakitKaydiEkle, yakitKaydiGuncelle } from '@/data/altKayitlarRepo';

export interface YakitFormDialogProps {
  acik: boolean;
  onAcikDegis: (acik: boolean) => void;
  araclar: Arac[];
  varsayilanAracId?: number | null;
  duzenlenecekKayit?: YakitKaydi | null;
  onBasarili?: () => void;
}

/**
 * Yakıt alımı ekleme ve düzenleme formu penceresi.
 * Ne yapar: Zod doğrulamalı yakıt bilgilerini toplar, kaydeder ve girilen km büyükse aracın güncel km'sini günceller.
 * Neye bağlı: src/core/semalar.ts, src/data/altKayitlarRepo.ts ve UI form bileşenlerine.
 * Nasıl çalışır: `duzenlenecekKayit` varsa düzenleme, yoksa yeni kayıt ekleme modunda çalışır.
 */
export function YakitFormDialog({
  acik,
  onAcikDegis,
  araclar,
  varsayilanAracId = null,
  duzenlenecekKayit = null,
  onBasarili,
}: YakitFormDialogProps): React.ReactElement {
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
  } = useForm<YakitFormDegerleri>({
    resolver: zodResolver(yakitFormSemasi),
    defaultValues: {
      arac_id: ilkAracId,
      tarih: bugunIsoTarih(),
      km: 0,
      litre: 0,
      tutar: 0,
      tam_depo: true,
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
        litre: duzenlenecekKayit.litre,
        tutar: duzenlenecekKayit.tutar,
        tam_depo: duzenlenecekKayit.tam_depo,
      });
    } else {
      const hedefId = varsayilanAracId ?? araclar[0]?.id ?? 0;
      const hedefArac = araclar.find((a) => a.id === hedefId);
      reset({
        arac_id: hedefId,
        tarih: bugunIsoTarih(),
        km: hedefArac ? hedefArac.guncel_km : 0,
        litre: Number.NaN,
        tutar: Number.NaN,
        tam_depo: true,
      });
    }
  }, [acik, duzenlenecekKayit, varsayilanAracId, araclar, reset]);

  const formuGonder = handleSubmit(async (degerler) => {
    setKayitHatasi(null);
    try {
      if (duzenlenecekKayit) {
        await yakitKaydiGuncelle(duzenlenecekKayit.id, degerler);
      } else {
        await yakitKaydiEkle(degerler);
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
              ? METINLER.kayitlar.yakitDuzenleBaslik
              : METINLER.kayitlar.yakitYeniBaslik}
          </DialogTitle>
          <DialogDescription>
            {METINLER.kayitlar.yakitFormAciklama}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={formuGonder} noValidate className="mt-4 space-y-4">
          <FormAlani
            id="yakit-arac"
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
                    id="yakit-arac"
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
              id="yakit-tarih"
              etiket="Tarih"
              zorunlu
              hataMesaji={errors.tarih?.message}
            >
              <Input
                id="yakit-tarih"
                type="date"
                aria-invalid={Boolean(errors.tarih)}
                {...register('tarih')}
              />
            </FormAlani>

            <FormAlani
              id="yakit-km"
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
                id="yakit-km"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="Örn. 86250"
                aria-invalid={Boolean(errors.km)}
                {...register('km', { valueAsNumber: true })}
              />
            </FormAlani>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormAlani
              id="yakit-litre"
              etiket="Litre"
              zorunlu
              hataMesaji={errors.litre?.message}
            >
              <Input
                id="yakit-litre"
                type="number"
                inputMode="decimal"
                step="0.01"
                min={0}
                placeholder="Örn. 42,50"
                aria-invalid={Boolean(errors.litre)}
                {...register('litre', { valueAsNumber: true })}
              />
            </FormAlani>

            <FormAlani
              id="yakit-tutar"
              etiket="Toplam Tutar (TL)"
              zorunlu
              hataMesaji={errors.tutar?.message}
            >
              <Input
                id="yakit-tutar"
                type="number"
                inputMode="decimal"
                step="0.01"
                min={0}
                placeholder="Örn. 1950,00"
                aria-invalid={Boolean(errors.tutar)}
                {...register('tutar', { valueAsNumber: true })}
              />
            </FormAlani>
          </div>

          <label
            htmlFor="yakit-tam-depo"
            className="flex min-h-12 items-start gap-3 rounded-xl border border-border bg-secondary/40 p-3.5 cursor-pointer select-none"
          >
            <input
              id="yakit-tam-depo"
              type="checkbox"
              className="mt-0.5 h-5 w-5 rounded border-input accent-primary cursor-pointer"
              {...register('tam_depo')}
            />
            <span className="space-y-0.5">
              <span className="block text-sm font-semibold text-foreground">
                Tam depo dolumu
              </span>
              <span className="block text-xs text-muted-foreground leading-relaxed">
                Depo tamamen dolduysa işaretli bırakın. İşaretli değilse yarım
                dolum olarak bir sonraki tam doluma eklenir.
              </span>
            </span>
          </label>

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
