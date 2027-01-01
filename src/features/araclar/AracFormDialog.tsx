import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Trash2 } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { aracFotografiSikistir } from '@/calc/fotografIsle';
import { baytBicimlendir } from '@/calc/genelHesaplar';
import { FormAlani } from '@/components/common/FormVeOnay';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Input, cn } from '@/components/ui/TemelOge';
import { useToast } from '@/components/ui/ToastSistemi';
import { METINLER } from '@/core/metinler';
import {
  ARAC_FOTOGRAF_SINIRLARI,
  ARAC_KASA_TIPLERI,
  ARAC_RENKLERI,
  DOGRULAMA_SINIRLARI,
  YAKIT_TURLERI,
  maksimumModelYiliGetir,
} from '@/core/sabitler';
import { aracFormSemasi, type AracFormDegerleri } from '@/core/semalar';
import type {
  Arac,
  AracKasaTipi,
  AracRenkKodu,
  YakitTuru,
} from '@/core/tipler';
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
  kasa_tipi: 'sedan',
  renk: 'beyaz',
};

/**
 * Yeni araç ekleme ve mevcut aracı düzenleme için modern form penceresi (kasa tipi, renk ve yerel fotoğraf destekli).
 * Ne yapar: React Hook Form + Zod doğrulamasıyla araç bilgilerini ve çevrimdışı sıkıştırılmış fotoğrafı veri katmanına yazar.
 * Neye bağlı: src/core/semalar.ts, src/calc/fotografIsle.ts, src/data/araclarRepo.ts ve useToast bağlamına.
 * Nasıl çalışır: Fotoğraf seçildiğinde cihaz içinde canvas ile optimize eder, kayıt/güncellemede Toast bildirimi verir.
 */
export function AracFormDialog({
  acik,
  onAcikDegis,
  duzenlenecekArac = null,
  onBasarili,
}: AracFormDialogProps): React.ReactElement {
  const toast = useToast();
  const [kayitHatasi, setKayitHatasi] = React.useState<string | null>(null);
  const [fotografBlob, setFotografBlob] = React.useState<Blob | null>(null);
  const [fotoOnizlemeUrl, setFotoOnizlemeUrl] = React.useState<string | null>(
    null,
  );
  const [fotoIsleniyor, setFotoIsleniyor] = React.useState(false);
  const [fotoHata, setFotoHata] = React.useState<string | null>(null);
  const dosyaGirdiRef = React.useRef<HTMLInputElement>(null);

  const duzenlemeModu = Boolean(duzenlenecekArac);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AracFormDegerleri>({
    resolver: zodResolver(aracFormSemasi),
    defaultValues: VARSAYILAN_DEGERLER,
  });

  const seciliRenk = watch('renk');

  React.useEffect(() => {
    if (!fotografBlob || fotografBlob.size <= 0) {
      setFotoOnizlemeUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(fotografBlob);
    setFotoOnizlemeUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [fotografBlob]);

  React.useEffect(() => {
    if (!acik) {
      return;
    }
    setKayitHatasi(null);
    setFotoHata(null);
    if (duzenlenecekArac) {
      reset({
        marka: duzenlenecekArac.marka,
        model: duzenlenecekArac.model,
        yil: duzenlenecekArac.yil,
        plaka: duzenlenecekArac.plaka,
        yakit_turu: duzenlenecekArac.yakit_turu,
        guncel_km: duzenlenecekArac.guncel_km,
        kasa_tipi: duzenlenecekArac.kasa_tipi ?? 'sedan',
        renk: duzenlenecekArac.renk ?? 'beyaz',
      });
      setFotografBlob(duzenlenecekArac.fotograf ?? null);
    } else {
      reset({
        ...VARSAYILAN_DEGERLER,
        yil: new Date().getFullYear(),
      });
      setFotografBlob(null);
    }
  }, [acik, duzenlenecekArac, reset]);

  const fotografSecildi = async (
    olay: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const dosya = olay.target.files?.[0];
    olay.target.value = '';
    if (!dosya) {
      return;
    }
    setFotoHata(null);
    setFotoIsleniyor(true);
    try {
      const sikistirilmis = await aracFotografiSikistir(dosya);
      setFotografBlob(sikistirilmis);
    } catch (yakalanan) {
      setFotoHata(
        yakalanan instanceof Error
          ? yakalanan.message
          : METINLER.genel.beklenmeyenHata,
      );
    } finally {
      setFotoIsleniyor(false);
    }
  };

  const formuGonder = handleSubmit(async (degerler) => {
    setKayitHatasi(null);
    try {
      let sonucId: number;
      const kayitVerisi = {
        ...degerler,
        fotograf: fotografBlob,
      };
      if (duzenlenecekArac) {
        await aracGuncelle(duzenlenecekArac.id, kayitVerisi);
        sonucId = duzenlenecekArac.id;
        toast.basari(METINLER.toast.aracGuncellendi);
      } else {
        sonucId = await aracEkle(kayitVerisi);
        toast.basari(METINLER.toast.aracEklendi);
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
      <DialogContent altCekmece className="max-h-[90dvh] overflow-y-auto">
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

          {/* Kasa Tipi ve Renk Seçimi */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormAlani
              id="arac-kasa"
              etiket={METINLER.aracForm.kasaTipiEtiket}
              hataMesaji={errors.kasa_tipi?.message}
            >
              <Controller
                control={control}
                name="kasa_tipi"
                render={({ field }) => (
                  <Select
                    value={field.value ?? 'sedan'}
                    onValueChange={(deger) =>
                      field.onChange(deger as AracKasaTipi)
                    }
                  >
                    <SelectTrigger id="arac-kasa">
                      <SelectValue
                        placeholder={METINLER.aracForm.kasaTipiYerTutucu}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {ARAC_KASA_TIPLERI.map((kasa) => (
                        <SelectItem key={kasa.deger} value={kasa.deger}>
                          {kasa.etiket}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormAlani>

            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">
                {METINLER.aracForm.renkEtiket}
              </p>
              <div
                role="radiogroup"
                aria-label="Araç rengi seçimi"
                className="flex flex-wrap gap-1.5"
              >
                {ARAC_RENKLERI.map((renkOgesi) => {
                  const aktif = seciliRenk === renkOgesi.deger;
                  return (
                    <button
                      key={renkOgesi.deger}
                      type="button"
                      role="radio"
                      aria-checked={aktif}
                      title={renkOgesi.etiket}
                      aria-label={renkOgesi.etiket}
                      onClick={() =>
                        setValue('renk', renkOgesi.deger as AracRenkKodu)
                      }
                      className={cn(
                        'inline-flex h-8 items-center gap-1.5 rounded-full border px-2 text-[11px] font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        aktif
                          ? 'border-primary bg-accent text-accent-foreground ring-1 ring-primary/30'
                          : 'border-border bg-card text-muted-foreground hover:bg-secondary',
                      )}
                    >
                      <span
                        className={cn(
                          'h-3.5 w-3.5 rounded-full shrink-0',
                          renkOgesi.kenarlikGerekli && 'border border-slate-400',
                        )}
                        style={{ backgroundColor: renkOgesi.hex }}
                        aria-hidden="true"
                      />
                      <span className="sr-only sm:not-sr-only">
                        {renkOgesi.etiket}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Yerel Araç Fotoğrafı Yükleme */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">
              {METINLER.aracForm.fotografEtiket}
            </p>
            <div className="rounded-2xl border border-dashed border-border bg-secondary/35 p-3.5 space-y-3">
              <input
                ref={dosyaGirdiRef}
                type="file"
                accept={ARAC_FOTOGRAF_SINIRLARI.kabulNiteligi}
                onChange={(e) => {
                  void fotografSecildi(e);
                }}
                className="sr-only"
                aria-label="Araç fotoğrafı yükle"
              />

              {fotoOnizlemeUrl ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <img
                    src={fotoOnizlemeUrl}
                    alt="Seçili araç fotoğrafı önizlemesi"
                    className="h-24 w-full rounded-xl object-cover border border-border sm:w-36 shrink-0"
                  />
                  <div className="flex-1 space-y-2 min-w-0">
                    <p className="text-xs font-medium text-foreground">
                      Optimize edilmiş yerel fotoğraf hazır
                      {fotografBlob
                        ? ` (${baytBicimlendir(fotografBlob.size)})`
                        : ''}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={fotoIsleniyor}
                        onClick={() => dosyaGirdiRef.current?.click()}
                      >
                        <ImagePlus className="h-4 w-4" aria-hidden="true" />
                        <span>{METINLER.aracForm.fotografDegistir}</span>
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="text-danger hover:bg-danger-soft hover:text-danger"
                        onClick={() => setFotografBlob(null)}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>{METINLER.aracForm.fotografKaldir}</span>
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {METINLER.aracForm.fotografYardim}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={fotoIsleniyor}
                    onClick={() => dosyaGirdiRef.current?.click()}
                  >
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {fotoIsleniyor
                        ? METINLER.genel.hazirlaniyor
                        : METINLER.aracForm.fotografSec}
                    </span>
                  </Button>
                </div>
              )}

              {fotoHata && (
                <p role="alert" className="text-xs font-medium text-danger">
                  {fotoHata}
                </p>
              )}
            </div>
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
              disabled={isSubmitting || fotoIsleniyor}
              onClick={() => onAcikDegis(false)}
            >
              {METINLER.genel.iptal}
            </Button>
            <Button type="submit" disabled={isSubmitting || fotoIsleniyor}>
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
