import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Upload, Download, ExternalLink, FileText, Image, Trash2 } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { bugunIsoTarih, tarihBicimlendir } from '@/calc/bicimlendir';
import { baytBicimlendir } from '@/calc/genelHesaplar';
import { FormAlani } from '@/components/common/FormVeOnay';
import { Button } from '@/components/ui/Button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Pencereler';
import { Input, Badge } from '@/components/ui/TemelOge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { METINLER } from '@/core/metinler';
import { BELGE_SINIRLARI, BELGE_TURLERI, belgeTuruEtiketiGetir } from '@/core/sabitler';
import { belgeFormSemasi, type BelgeFormDegerleri } from '@/core/semalar';
import type { BelgeTuru, Belge } from '@/core/tipler';
import { belgeDosyasiniDogrula, belgeKaydet } from '@/data/aracEkRepo';
import { Card, CardContent } from '@/components/ui/Card';

export interface BelgeEkleDialogProps {
  acik: boolean;
  onAcikDegis: (acik: boolean) => void;
  aracId: number;
  onBasarili?: () => void;
}

/**
 * Araca PDF veya fotoğraf belgesi eklemek için yerel dosya yükleme penceresi.
 * Ne yapar: 10 MB sınırı ve MIME kontrolüyle seçilen dosyayı IndexedDB'ye Blob olarak kaydeder.
 * Neye bağlı: belgeFormSemasi, belgeDosyasiniDogrula, belgeKaydet ve UI Dialog bileşenlerine.
 * Nasıl çalışır: Depolama doluysa (`QuotaExceededError`) veya boyut aşılırsa anlaşılır Türkçe hata gösterir.
 */
export function BelgeEkleDialog({
  acik,
  onAcikDegis,
  aracId,
  onBasarili,
}: BelgeEkleDialogProps): React.ReactElement {
  const [seciliDosya, setSeciliDosya] = React.useState<File | null>(null);
  const [dosyaHatasi, setDosyaHatasi] = React.useState<string | null>(null);
  const [kayitHatasi, setKayitHatasi] = React.useState<string | null>(null);
  const dosyaGirdiRef = React.useRef<HTMLInputElement | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BelgeFormDegerleri>({
    resolver: zodResolver(belgeFormSemasi),
    defaultValues: {
      tur: 'police',
      ad: '',
    },
  });

  const mevcutAd = watch('ad');

  React.useEffect(() => {
    if (!acik) {
      return;
    }
    reset({ tur: 'police', ad: '' });
    setSeciliDosya(null);
    setDosyaHatasi(null);
    setKayitHatasi(null);
    if (dosyaGirdiRef.current) {
      dosyaGirdiRef.current.value = '';
    }
  }, [acik, reset]);

  const dosyaSecildi = (olay: React.ChangeEvent<HTMLInputElement>): void => {
    const dosya = olay.target.files?.[0] ?? null;
    setDosyaHatasi(null);
    setKayitHatasi(null);
    if (!dosya) {
      setSeciliDosya(null);
      return;
    }
    try {
      belgeDosyasiniDogrula(dosya);
      setSeciliDosya(dosya);
      if (!mevcutAd.trim()) {
        setValue('ad', dosya.name.slice(0, 120), { shouldValidate: true });
      }
    } catch (hata) {
      setSeciliDosya(null);
      setDosyaHatasi(
        hata instanceof Error ? hata.message : METINLER.genel.beklenmeyenHata,
      );
    }
  };

  const formuGonder = handleSubmit(async (degerler) => {
    setKayitHatasi(null);
    if (!seciliDosya) {
      setDosyaHatasi('Lütfen bir PDF veya fotoğraf dosyası seçin.');
      return;
    }
    try {
      await belgeKaydet({
        arac_id: aracId,
        tur: degerler.tur,
        ad: degerler.ad,
        dosya: seciliDosya,
        eklenme_tarihi: bugunIsoTarih(),
      });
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
          <DialogTitle>{METINLER.belgeler.yeniBaslik}</DialogTitle>
          <DialogDescription>
            {METINLER.belgeler.formAciklama}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={formuGonder} noValidate className="mt-4 space-y-4">
          <FormAlani
            id="belge-dosya"
            etiket="Dosya (PDF, JPG, PNG, WebP)"
            zorunlu
            yardimMetni={`En fazla ${BELGE_SINIRLARI.maxBoyutMb} MB boyutunda dosya seçebilirsiniz.`}
            hataMesaji={dosyaHatasi ?? undefined}
          >
            <div className="flex flex-col gap-2">
              <input
                ref={dosyaGirdiRef}
                id="belge-dosya"
                type="file"
                accept={BELGE_SINIRLARI.kabulNiteligi}
                onChange={dosyaSecildi}
                className="sr-only"
              />
              <Button
                type="button"
                variant="outline"
                className="w-full justify-start"
                onClick={() => dosyaGirdiRef.current?.click()}
              >
                <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {seciliDosya
                    ? `${seciliDosya.name} (${baytBicimlendir(seciliDosya.size)})`
                    : 'Dosya Seç'}
                </span>
              </Button>
            </div>
          </FormAlani>

          <FormAlani
            id="belge-tur"
            etiket="Belge Türü"
            zorunlu
            hataMesaji={errors.tur?.message}
          >
            <Controller
              control={control}
              name="tur"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(deger) => field.onChange(deger as BelgeTuru)}
                >
                  <SelectTrigger
                    id="belge-tur"
                    aria-invalid={Boolean(errors.tur)}
                  >
                    <SelectValue placeholder="Belge türü seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {BELGE_TURLERI.map((tur) => (
                      <SelectItem key={tur.deger} value={tur.deger}>
                        {tur.etiket}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormAlani>

          <FormAlani
            id="belge-ad"
            etiket="Belge Adı"
            zorunlu
            hataMesaji={errors.ad?.message}
          >
            <Input
              id="belge-ad"
              placeholder="Örn. 2027 Trafik Sigortası Poliçesi"
              autoComplete="off"
              aria-invalid={Boolean(errors.ad)}
              {...register('ad')}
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
                : METINLER.genel.kaydet}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export interface BelgeKartiProps {
  belge: Belge;
  onSil: (belge: Belge) => void;
}

/**
 * Tek bir yerel belgeyi listeleyen, internetsiz açma/önizleme, indirme ve silme sunan kart bileşeni.
 * Ne yapar: IndexedDB'deki Blob dosyasını internet gerektirmeden açar veya indirir.
 * Neye bağlı: tarihBicimlendir, baytBicimlendir, belgeTuruEtiketiGetir ve UI Card/Dialog bileşenlerine.
 * Nasıl çalışır: Görselleri modal içinde önizler, PDF'leri yerel Blob URL ile açar ve kapatıldığında URL belleğini temizler.
 */
export function BelgeKarti({
  belge,
  onSil,
}: BelgeKartiProps): React.ReactElement {
  const [onizlemeUrl, setOnizlemeUrl] = React.useState<string | null>(null);
  const gorselMi = belge.dosya.type.startsWith('image/');

  React.useEffect(() => {
    return () => {
      if (onizlemeUrl) {
        URL.revokeObjectURL(onizlemeUrl);
      }
    };
  }, [onizlemeUrl]);

  const belgeyiAc = (): void => {
    const url = URL.createObjectURL(belge.dosya);
    if (gorselMi) {
      setOnizlemeUrl(url);
      return;
    }
    const yeniPencere = window.open(url, '_blank', 'noopener,noreferrer');
    if (!yeniPencere) {
      belgeyiIndir();
    }
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const belgeyiIndir = (): void => {
    const url = URL.createObjectURL(belge.dosya);
    const link = document.createElement('a');
    link.href = url;
    link.download = belge.ad || `belge-${belge.id}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Card>
        <CardContent className="p-4 sm:p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                {gorselMi ? (
                  <Image className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <FileText className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-bold text-foreground">
                    {belge.ad}
                  </p>
                  <Badge variant="secondary">
                    {belgeTuruEtiketiGetir(belge.tur)}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {tarihBicimlendir(belge.eklenme_tarihi)} •{' '}
                  {baytBicimlendir(belge.dosya.size)}
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              aria-label={`${belge.ad} belgesini sil`}
              title={METINLER.genel.sil}
              className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => onSil(belge)}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="soft" onClick={belgeyiAc}>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>{METINLER.genel.ac}</span>
            </Button>
            <Button size="sm" variant="outline" onClick={belgeyiIndir}>
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{METINLER.genel.indir}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(onizlemeUrl)}
        onOpenChange={(acik) => {
          if (!acik && onizlemeUrl) {
            URL.revokeObjectURL(onizlemeUrl);
            setOnizlemeUrl(null);
          }
        }}
      >
        <DialogContent altCekmece={false} className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{belge.ad}</DialogTitle>
            <DialogDescription>
              {belgeTuruEtiketiGetir(belge.tur)} •{' '}
              {tarihBicimlendir(belge.eklenme_tarihi)} •{' '}
              {baytBicimlendir(belge.dosya.size)}
            </DialogDescription>
          </DialogHeader>
          {onizlemeUrl && (
            <div className="mt-3 overflow-hidden rounded-xl border border-border bg-secondary/40">
              <img
                src={onizlemeUrl}
                alt={belge.ad}
                className="max-h-[65dvh] w-full object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
