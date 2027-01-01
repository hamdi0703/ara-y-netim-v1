import * as React from 'react';
import { Building2, Calendar, FileCheck2, Gauge, Save, ShieldAlert } from 'lucide-react';
import { kmBicimlendir } from '@/calc/genelHesaplar';
import { tarihBicimlendir, tlBicimlendir } from '@/calc/bicimlendir';
import { BilgiIpucu } from '@/components/common/BilgiIpucu';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, Input, Label } from '@/components/ui/TemelOge';
import { METINLER } from '@/core/metinler';
import { DOGRULAMA_SINIRLARI } from '@/core/sabitler';
import { ekspertizRaporUstBilgiSemasi } from '@/core/semalar';
import type { EkspertizRaporu } from '@/core/tipler';

export interface EkspertizRaporUstBilgiProps {
  rapor: EkspertizRaporu | null;
  varsayilanKm: number;
  onKaydet: (veri: {
    tarih: string;
    firma: string;
    km: number | null;
    tramer_tutari: number | null;
    genel_not: string;
  }) => Promise<void>;
}

/**
 * Ekspertiz tarih, firma, kilometre, Tramer hasar kaydı ve genel not bilgilerini yöneten kart.
 * Ne yapar: Raporun üst bilgilerini özetler ve tek dokunuşla düzenlenip kaydedilmesini sağlar.
 * Neye bağlı: ekspertizRaporUstBilgiSemasi, BilgiIpucu ve Card/Input bileşenlerine.
 * Nasıl çalışır: Düzenleme modu açıldığında Zod ile doğrulayıp `onKaydet` geri çağırımını yürütür.
 */
export function EkspertizRaporUstBilgi({
  rapor,
  varsayilanKm,
  onKaydet,
}: EkspertizRaporUstBilgiProps): React.ReactElement {
  const [duzenlemeAcik, setDuzenlemeAcik] = React.useState(false);
  const [tarih, setTarih] = React.useState(rapor?.tarih ?? '');
  const [firma, setFirma] = React.useState(rapor?.firma ?? '');
  const [kmMetin, setKmMetin] = React.useState(
    rapor?.km !== null && rapor?.km !== undefined ? String(rapor.km) : '',
  );
  const [tramerMetin, setTramerMetin] = React.useState(
    rapor?.tramer_tutari !== null && rapor?.tramer_tutari !== undefined
      ? String(rapor.tramer_tutari)
      : '',
  );
  const [genelNot, setGenelNot] = React.useState(rapor?.genel_not ?? '');
  const [hata, setHata] = React.useState<string | null>(null);
  const [kaydediliyor, setKaydediliyor] = React.useState(false);

  React.useEffect(() => {
    setTarih(rapor?.tarih ?? '');
    setFirma(rapor?.firma ?? '');
    setKmMetin(
      rapor?.km !== null && rapor?.km !== undefined ? String(rapor.km) : '',
    );
    setTramerMetin(
      rapor?.tramer_tutari !== null && rapor?.tramer_tutari !== undefined
        ? String(rapor.tramer_tutari)
        : '',
    );
    setGenelNot(rapor?.genel_not ?? '');
  }, [rapor]);

  const formuGonder = async (olay: React.FormEvent): Promise<void> => {
    olay.preventDefault();
    setHata(null);

    const parsedKm = kmMetin.trim() === '' ? null : Number(kmMetin.trim());
    const parsedTramer =
      tramerMetin.trim() === '' ? null : Number(tramerMetin.trim());

    const kontrol = ekspertizRaporUstBilgiSemasi.safeParse({
      tarih,
      firma,
      km: parsedKm,
      tramer_tutari: parsedTramer,
      genel_not: genelNot,
    });

    if (!kontrol.success) {
      setHata(
        kontrol.error.issues[0]?.message ?? METINLER.genel.beklenmeyenHata,
      );
      return;
    }

    setKaydediliyor(true);
    try {
      await onKaydet(kontrol.data);
      setDuzenlemeAcik(false);
    } catch (yakalanan) {
      setHata(
        yakalanan instanceof Error
          ? yakalanan.message
          : METINLER.genel.beklenmeyenHata,
      );
    } finally {
      setKaydediliyor(false);
    }
  };

  const bilgiVarMi = Boolean(
    rapor?.tarih ||
      rapor?.firma ||
      rapor?.km !== null ||
      rapor?.tramer_tutari !== null ||
      rapor?.genel_not,
  );

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <CardTitle className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-primary" aria-hidden="true" />
            <span>Ekspertiz Rapor Bilgileri ve Tramer</span>
          </CardTitle>
          <CardDescription>
            Raporun alındığı tarih, eksper firması, kilometre ve Tramer hasar kaydı özeti.
          </CardDescription>
        </div>

        <Button
          variant={duzenlemeAcik ? 'outline' : 'soft'}
          size="sm"
          onClick={() => {
            setHata(null);
            setDuzenlemeAcik((onceki) => !onceki);
          }}
        >
          {duzenlemeAcik
            ? METINLER.genel.iptal
            : bilgiVarMi
              ? 'Bilgileri Düzenle'
              : 'Rapor Bilgisi Ekle'}
        </Button>
      </CardHeader>

      <CardContent>
        {duzenlemeAcik ? (
          <form onSubmit={formuGonder} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <Label htmlFor="ekspertiz-tarih">Ekspertiz Tarihi</Label>
                <Input
                  id="ekspertiz-tarih"
                  type="date"
                  value={tarih}
                  onChange={(e) => setTarih(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ekspertiz-firma">Ekspertiz Firması</Label>
                <Input
                  id="ekspertiz-firma"
                  maxLength={DOGRULAMA_SINIRLARI.maxEkspertizFirmaUzunlugu}
                  placeholder="Örn. TSE Yetkili Ekspertiz"
                  value={firma}
                  onChange={(e) => setFirma(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ekspertiz-km">Yapıldığı Kilometre</Label>
                <Input
                  id="ekspertiz-km"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={DOGRULAMA_SINIRLARI.maxKm}
                  placeholder={String(varsayilanKm)}
                  value={kmMetin}
                  onChange={(e) => setKmMetin(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <Label htmlFor="ekspertiz-tramer">Tramer Toplamı (₺)</Label>
                  <BilgiIpucu
                    baslik="Tramer / Hasar Kaydı"
                    metin={METINLER.ekspertiz.tramerIpucu}
                    etiket="Tramer hasar kaydı hakkında bilgi"
                    hiza="sag"
                  />
                </div>
                <Input
                  id="ekspertiz-tramer"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.01"
                  placeholder="Örn. 0 veya 18500"
                  value={tramerMetin}
                  onChange={(e) => setTramerMetin(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ekspertiz-genel-not">Genel Değerlendirme Notu</Label>
              <Input
                id="ekspertiz-genel-not"
                maxLength={DOGRULAMA_SINIRLARI.maxNotUzunlugu}
                placeholder="Ekspertiz uzmanının genel görüşü, tavsiye edilen bakımlar vb."
                value={genelNot}
                onChange={(e) => setGenelNot(e.target.value)}
              />
            </div>

            {hata && (
              <p role="alert" className="text-xs font-medium text-danger">
                {hata}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDuzenlemeAcik(false)}
              >
                {METINLER.genel.iptal}
              </Button>
              <Button type="submit" disabled={kaydediliyor}>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>
                  {kaydediliyor ? METINLER.genel.kaydediliyor : METINLER.genel.kaydet}
                </span>
              </Button>
            </div>
          </form>
        ) : !bilgiVarMi ? (
          <div className="rounded-xl border border-dashed border-border bg-secondary/35 px-4 py-4 text-xs text-muted-foreground">
            Henüz ekspertiz tarih, firma veya Tramer bilgisi girilmemiş. Sağ üstteki düğmeden ekleyebilirsiniz.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-secondary/35 p-3">
                <Calendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[11px] text-muted-foreground">Rapor Tarihi</p>
                  <p className="truncate text-sm font-semibold text-foreground">
                    {rapor?.tarih ? tarihBicimlendir(rapor.tarih) : 'Belirtilmedi'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-secondary/35 p-3">
                <Building2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[11px] text-muted-foreground">Eksper Firması</p>
                  <p className="truncate text-sm font-semibold text-foreground">
                    {rapor?.firma || 'Belirtilmedi'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-secondary/35 p-3">
                <Gauge className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[11px] text-muted-foreground">Ekspertiz KM</p>
                  <p className="truncate text-sm font-semibold text-foreground">
                    {rapor?.km !== null && rapor?.km !== undefined
                      ? kmBicimlendir(rapor.km)
                      : 'Belirtilmedi'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-secondary/35 p-3">
                <ShieldAlert className="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-muted-foreground">Tramer Kaydı</p>
                  <div className="mt-0.5">
                    {rapor?.tramer_tutari === null ||
                    rapor?.tramer_tutari === undefined ? (
                      <span className="text-sm font-semibold text-muted-foreground">
                        Girilmedi
                      </span>
                    ) : rapor.tramer_tutari === 0 ? (
                      <Badge variant="success">Hasar Kayıtsız (0 ₺)</Badge>
                    ) : (
                      <Badge variant="warning">
                        {tlBicimlendir(rapor.tramer_tutari)}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {rapor?.genel_not && (
              <div className="rounded-xl border border-border/80 bg-secondary/25 px-4 py-3 text-xs text-foreground leading-relaxed">
                <span className="font-semibold text-muted-foreground">
                  Genel Not:{' '}
                </span>
                {rapor.genel_not}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
