import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { aracTamAdiOlustur, kmBicimlendir } from '@/calc/genelHesaplar';
import { FormAlani } from '@/components/common/FormVeOnay';
import { Button } from '@/components/ui/Button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Pencereler';
import { Input } from '@/components/ui/TemelOge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { METINLER } from '@/core/metinler';
import { HATIRLATMA_TURLERI } from '@/core/sabitler';
import { hatirlatmaFormSemasi, type HatirlatmaFormDegerleri } from '@/core/semalar';
import type { Arac, Hatirlatma, HatirlatmaTuru } from '@/core/tipler';
import { hatirlatmaEkle, hatirlatmaGuncelle } from '@/data/altKayitlarRepo';

export interface HatirlatmaFormDialogProps {
  acik: boolean;
  onAcikDegis: (acik: boolean) => void;
  araclar: Arac[];
  varsayilanAracId?: number | null;
  duzenlenecekKayit?: Hatirlatma | null;
  onBasarili?: () => void;
}

/**
 * Tarih veya kilometre bazlı hatırlatma ekleme ve düzenleme penceresi.
 * Ne yapar: Sigorta, kasko, muayene, yağ değişimi ve özel hatırlatmaları Zod ile doğrular ve kaydeder.
 * Neye bağlı: src/core/semalar.ts, HATIRLATMA_TURLERI ve src/data/altKayitlarRepo.ts fonksiyonlarına.
 * Nasıl çalışır: Hedef tarih veya hedef km alanlarından en az birinin girilmesini zorunlu tutar.
 */
export function HatirlatmaFormDialog({
  acik,
  onAcikDegis,
  araclar,
  varsayilanAracId = null,
  duzenlenecekKayit = null,
  onBasarili,
}: HatirlatmaFormDialogProps): React.ReactElement {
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
  } = useForm<HatirlatmaFormDegerleri>({
    resolver: zodResolver(hatirlatmaFormSemasi),
    defaultValues: {
      arac_id: ilkAracId,
      tur: 'sigorta',
      hedef_tarih: '',
      hedef_km: null,
      aciklama: '',
      tamamlandi: false,
    },
  });

  const seciliAracId = watch('arac_id');
  const seciliTur = watch('tur');
  const seciliArac = araclar.find((a) => a.id === seciliAracId);

  React.useEffect(() => {
    if (!acik) {
      return;
    }
    setKayitHatasi(null);
    if (duzenlenecekKayit) {
      reset({
        arac_id: duzenlenecekKayit.arac_id,
        tur: duzenlenecekKayit.tur,
        hedef_tarih: duzenlenecekKayit.hedef_tarih,
        hedef_km: duzenlenecekKayit.hedef_km,
        aciklama: duzenlenecekKayit.aciklama ?? '',
        tamamlandi: duzenlenecekKayit.tamamlandi,
      });
    } else {
      reset({
        arac_id: varsayilanAracId ?? araclar[0]?.id ?? 0,
        tur: 'sigorta',
        hedef_tarih: '',
        hedef_km: null,
        aciklama: '',
        tamamlandi: false,
      });
    }
  }, [acik, duzenlenecekKayit, varsayilanAracId, araclar, reset]);

  const formuGonder = handleSubmit(async (degerler) => {
    setKayitHatasi(null);
    try {
      if (duzenlenecekKayit) {
        await hatirlatmaGuncelle(duzenlenecekKayit.id, degerler);
      } else {
        await hatirlatmaEkle(degerler);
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
              ? METINLER.hatirlatmalar.duzenleBaslik
              : METINLER.hatirlatmalar.yeniBaslik}
          </DialogTitle>
          <DialogDescription>
            {METINLER.hatirlatmalar.formAciklama}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={formuGonder} noValidate className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormAlani
              id="hatirlatma-arac"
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
                      id="hatirlatma-arac"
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

            <FormAlani
              id="hatirlatma-tur"
              etiket="Hatırlatma Türü"
              zorunlu
              hataMesaji={errors.tur?.message}
            >
              <Controller
                control={control}
                name="tur"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(deger) =>
                      field.onChange(deger as HatirlatmaTuru)
                    }
                  >
                    <SelectTrigger
                      id="hatirlatma-tur"
                      aria-invalid={Boolean(errors.tur)}
                    >
                      <SelectValue placeholder="Tür seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {HATIRLATMA_TURLERI.map((tur) => (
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
              id="hatirlatma-tarih"
              etiket="Hedef Tarih"
              yardimMetni="Tarihli hatırlatmalar takvime (.ics) eklenebilir."
              hataMesaji={errors.hedef_tarih?.message}
            >
              <Input
                id="hatirlatma-tarih"
                type="date"
                aria-invalid={Boolean(errors.hedef_tarih)}
                {...register('hedef_tarih')}
              />
            </FormAlani>

            <FormAlani
              id="hatirlatma-km"
              etiket="Hedef Kilometre"
              yardimMetni={
                seciliArac
                  ? `Aracın güncel km'si: ${kmBicimlendir(seciliArac.guncel_km)}`
                  : undefined
              }
              hataMesaji={errors.hedef_km?.message}
            >
              <Input
                id="hatirlatma-km"
                type="number"
                inputMode="numeric"
                min={1}
                placeholder="Örn. 95000"
                aria-invalid={Boolean(errors.hedef_km)}
                {...register('hedef_km', {
                  setValueAs: (deger: string) =>
                    deger.trim() === '' ? null : Number(deger),
                })}
              />
            </FormAlani>
          </div>

          <FormAlani
            id="hatirlatma-aciklama"
            etiket={
              seciliTur === 'ozel'
                ? 'Özel Hatırlatma Açıklaması'
                : 'Kısa Not (İsteğe Bağlı)'
            }
            hataMesaji={errors.aciklama?.message}
          >
            <Input
              id="hatirlatma-aciklama"
              placeholder={
                seciliTur === 'ozel'
                  ? 'Örn. Kış lastiği değişimi, akü kontrolü...'
                  : 'Örn. Yetkili servis randevusu...'
              }
              autoComplete="off"
              aria-invalid={Boolean(errors.aciklama)}
              {...register('aciklama')}
            />
          </FormAlani>

          {duzenlemeModu && (
            <label
              htmlFor="hatirlatma-tamamlandi"
              className="flex min-h-11 items-center gap-3 rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5 cursor-pointer select-none"
            >
              <input
                id="hatirlatma-tamamlandi"
                type="checkbox"
                className="h-5 w-5 rounded border-input accent-primary cursor-pointer"
                {...register('tamamlandi')}
              />
              <span className="text-sm font-medium text-foreground">
                Tamamlandı olarak işaretle
              </span>
            </label>
          )}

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
