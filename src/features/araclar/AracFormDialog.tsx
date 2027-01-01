import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { FormAlani } from '@/components/common/FormVeOnay';
import { Button } from '@/components/ui/Button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Pencereler';
import { Input } from '@/components/ui/TemelOge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { METINLER } from '@/core/metinler';
import { DOGRULAMA_SINIRLARI, YAKIT_TURLERI, maksimumModelYiliGetir } from '@/core/sabitler';
import { aracFormSemasi, type AracFormDegerleri } from '@/core/semalar';
import type { Arac, YakitTuru } from '@/core/tipler';
import { aracEkle, aracGuncelle } from '@/data/araclarRepo';

export interface AracFormDialogProps {
  acik: boolean;
  onAcikDegis: (acik: boolean) => void;
  duzenlenecekArac?: Arac | null;
  onBasarili?: (aracId: number) => void;
}

const VARSAYILAN_DEGERLER: AracFormDegerleri = {
  marka: '',
  model: '',
  yil: new Date().getFullYear(),
  plaka: '',
  yakit_turu: 'benzin',
  guncel_km: 0,
};

/**
 * Yeni araç ekleme ve mevcut aracı düzenleme için mobil dostu form penceresi.
 * Ne yapar: React Hook Form + Zod doğrulamasıyla araç bilgilerini toplar ve veri katmanına yazar.
 * Neye bağlı: src/core/semalar.ts, src/data/araclarRepo.ts ve UI Dialog/FormAlani bileşenlerine.
 * Nasıl çalışır: `duzenlenecekArac` varsa güncelleme, yoksa yeni kayıt ekleme modunda çalışır.
 */
export function AracFormDialog({
  acik,
  onAcikDegis,
  duzenlenecekArac = null,
  onBasarili,
}: AracFormDialogProps): React.ReactElement {
  const [kayitHatasi, setKayitHatasi] = React.useState<string | null>(null);
  const duzenlemeModu = Boolean(duzenlenecekArac);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AracFormDegerleri>({
    resolver: zodResolver(aracFormSemasi),
    defaultValues: VARSAYILAN_DEGERLER,
  });

  React.useEffect(() => {
    if (!acik) {
      return;
    }
    setKayitHatasi(null);
    if (duzenlenecekArac) {
      reset({
        marka: duzenlenecekArac.marka,
        model: duzenlenecekArac.model,
        yil: duzenlenecekArac.yil,
        plaka: duzenlenecekArac.plaka,
        yakit_turu: duzenlenecekArac.yakit_turu,
        guncel_km: duzenlenecekArac.guncel_km,
      });
    } else {
      reset({
        ...VARSAYILAN_DEGERLER,
        yil: new Date().getFullYear(),
      });
    }
  }, [acik, duzenlenecekArac, reset]);

  const formuGonder = handleSubmit(async (degerler) => {
    setKayitHatasi(null);
    try {
      let sonucId: number;
      if (duzenlenecekArac) {
        await aracGuncelle(duzenlenecekArac.id, degerler);
        sonucId = duzenlenecekArac.id;
      } else {
        sonucId = await aracEkle(degerler);
      }
      onAcikDegis(false);
      onBasarili?.(sonucId);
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
              ? METINLER.garajim.formDuzenleBaslik
              : METINLER.garajim.formYeniBaslik}
          </DialogTitle>
          <DialogDescription>
            {duzenlemeModu
              ? METINLER.garajim.formDuzenleAciklama
              : METINLER.garajim.formYeniAciklama}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={formuGonder} noValidate className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormAlani
              id="arac-marka"
              etiket={METINLER.aracForm.markaEtiket}
              zorunlu
              hataMesaji={errors.marka?.message}
            >
              <Input
                id="arac-marka"
                placeholder={METINLER.aracForm.markaYerTutucu}
                autoComplete="off"
                aria-invalid={Boolean(errors.marka)}
                aria-describedby={errors.marka ? 'arac-marka-hata' : undefined}
                {...register('marka')}
              />
            </FormAlani>

            <FormAlani
              id="arac-model"
              etiket={METINLER.aracForm.modelEtiket}
              zorunlu
              hataMesaji={errors.model?.message}
            >
              <Input
                id="arac-model"
                placeholder={METINLER.aracForm.modelYerTutucu}
                autoComplete="off"
                aria-invalid={Boolean(errors.model)}
                aria-describedby={errors.model ? 'arac-model-hata' : undefined}
                {...register('model')}
              />
            </FormAlani>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormAlani
              id="arac-yil"
              etiket={METINLER.aracForm.yilEtiket}
              zorunlu
              hataMesaji={errors.yil?.message}
            >
              <Input
                id="arac-yil"
                type="number"
                inputMode="numeric"
                min={DOGRULAMA_SINIRLARI.minYil}
                max={maksimumModelYiliGetir()}
                placeholder={METINLER.aracForm.yilYerTutucu}
                aria-invalid={Boolean(errors.yil)}
                aria-describedby={errors.yil ? 'arac-yil-hata' : undefined}
                {...register('yil', { valueAsNumber: true })}
              />
            </FormAlani>

            <FormAlani
              id="arac-yakit"
              etiket={METINLER.aracForm.yakitTuruEtiket}
              zorunlu
              hataMesaji={errors.yakit_turu?.message}
            >
              <Controller
                control={control}
                name="yakit_turu"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(deger) => field.onChange(deger as YakitTuru)}
                  >
                    <SelectTrigger
                      id="arac-yakit"
                      aria-invalid={Boolean(errors.yakit_turu)}
                      aria-describedby={
                        errors.yakit_turu ? 'arac-yakit-hata' : undefined
                      }
                    >
                      <SelectValue
                        placeholder={METINLER.aracForm.yakitTuruYerTutucu}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {YAKIT_TURLERI.map((tur) => (
                        <SelectItem key={tur.deger} value={tur.deger}>
                          {tur.etiket}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormAlani>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormAlani
              id="arac-km"
              etiket={METINLER.aracForm.guncelKmEtiket}
              zorunlu
              hataMesaji={errors.guncel_km?.message}
            >
              <Input
                id="arac-km"
                type="number"
                inputMode="numeric"
                min={DOGRULAMA_SINIRLARI.minKm}
                max={DOGRULAMA_SINIRLARI.maxKm}
                placeholder={METINLER.aracForm.guncelKmYerTutucu}
                aria-invalid={Boolean(errors.guncel_km)}
                aria-describedby={errors.guncel_km ? 'arac-km-hata' : undefined}
                {...register('guncel_km', { valueAsNumber: true })}
              />
            </FormAlani>

            <FormAlani
              id="arac-plaka"
              etiket={METINLER.aracForm.plakaEtiket}
              yardimMetni={METINLER.aracForm.plakaYardim}
              hataMesaji={errors.plaka?.message}
            >
              <Input
                id="arac-plaka"
                placeholder={METINLER.aracForm.plakaYerTutucu}
                autoComplete="off"
                className="uppercase"
                aria-invalid={Boolean(errors.plaka)}
                aria-describedby={
                  errors.plaka ? 'arac-plaka-hata' : 'arac-plaka-yardim'
                }
                {...register('plaka')}
              />
            </FormAlani>
          </div>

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
                ? METINLER.garajim.kaydediliyor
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
