# OtoTakip — Yerel ve Çevrimdışı Araç Takip PWA

**OtoTakip**, araç sahiplerinin yakıt alımlarını, bakım ve masraflarını, yaklaşan/geciken hatırlatmalarını, belgelerini (PDF/fotoğraf) ve kaporta/boya ekspertiz durumunu **tamamen kendi cihazında**, hesapsız, sunucusuz ve ilk açılıştan sonra **internetsiz** olarak takip edebileceği Türkçe bir Progressive Web App (PWA) uygulamasıdır.

---

## Temel Özellikler

- **Garajım:** Birden fazla araç ekleme, düzenleme, detay görünümü, onaylı kademeli silme ve varsayılan araç seçimi.
- **Yakıt ve Masraflar:** Zod doğrulamalı formlar, otomatik `guncel_km` güncellemesi, filtreleme, düzenleme, onaylı silme ve `+` düğmesinden hızlı kayıt.
- **Akıllı Tüketim Hesabı:** İki tam dolum arasındaki litre / gidilen km × 100 (`L/100 km`) ve km başı yakıt maliyeti (`TL/km`). Aradaki yarım dolumlar eklenir; yetersiz veri, sıfır veya geriye giden km durumlarında yanıltıcı sonuç yerine açık Türkçe nedeni gösterilir.
- **Hatırlatmalar & Takvim:** Sigorta, kasko, muayene, yağ değişimi ve özel hatırlatmalar (tarih veya km bazlı); 8–30 gün / ≤ 1.000 km **sarı**, son 7 gün ve gecikenler **kırmızı** (renk + yazı + ikon), tamamlandı işaretleme ve tarihli kayıtlar için yerel **`.ics` Takvime Ekle** indirme.
- **Raporlar (Recharts):** Aylık/yıllık masraf grafiği, masraf kategori dağılımı ve yakıt tüketim trend grafiği (açık ve koyu temada yüksek kontrast).
- **Belgeler (IndexedDB Blob):** Poliçe, fiş, ruhsat ve diğer PDF/fotoğraf dosyalarını (10 MB sınırıyla) cihazda saklama, internetsiz açma/indirme ve onaylı silme.
- **Ekspertiz (Dexie Sürüm 2):** Üstten görünüş 13 parçalı etkileşimli SVG araç çizimi (Orijinal / Boyalı / Değişen).
- **Yedekleme ve Dışa Aktarma:** Tüm 6 tablo + belge dosyalarını şema sürümüyle tek `.zip` dosyasına yedekleme, ön doğrulamalı ve tek transaction'lı atomik geri yükleme, Excel uyumlu **CSV (UTF-8 BOM)** ve gömülü Türkçe fontlu **PDF** araç geçmişi raporu.
- **Çevrimdışı PWA & Güncelleme:** Sıfır CDN, tüm font ve varlıklar paketli, kalıcı depolama (`navigator.storage.persist`) desteği, 30 günlük yedek hatırlatması, iPhone Ana Ekrana Ekle rehberi ve yeni sürümde "Güncelle" bildirimi.

---

## Yerel Kurulum, Test ve Derleme

Gereksinim: **Node.js 20 LTS** veya üzeri.

```bash
npm install
npm run typecheck
npm run test
npm run build
npm run preview
```

Üretim derlemesi proje kökünde `dist/` klasörünü oluşturur.

---

## Yayınlama Rehberi (Ücretsiz HTTPS Barındırma)

PWA'ların (Service Worker ve Ana Ekrana Ekle) çalışabilmesi için uygulamanın **HTTPS** üzerinden sunulması gerekir. Derlediğiniz `dist/` klasörünü aşağıdaki ücretsiz servislerden biriyle dakikalar içinde yayınlayabilirsiniz (uygulama `HashRouter` ve `base: './'` kullandığından özel sunucu yönlendirme kuralı gerektirmez):

### Seçenek 1: Cloudflare Pages (Önerilen)
1. [dash.cloudflare.com](https://dash.cloudflare.com) adresinde ücretsiz hesap açıp **Workers & Pages → Create → Pages** bölümüne gidin.
2. **Direct Upload** seçeneğini seçin, proje adı verin (ör. `ototakip`).
3. Yerelde `npm run build` ile oluşturduğunuz **`dist/`** klasörünü sürükleyip bırakın ve **Deploy site** düğmesine basın.
4. Cloudflare size otomatik olarak `https://ototakip.pages.dev` şeklinde ücretsiz HTTPS adresi verir. *(İsterseniz GitHub deponuzu bağlayıp `Build command: npm run build`, `Build output directory: dist` ayarlayarak her push'ta otomatik yayın alabilirsiniz.)*

### Seçenek 2: Netlify (Sürükle-Bırak veya Git)
1. [app.netlify.com/drop](https://app.netlify.com/drop) sayfasını açın.
2. `npm run build` çıktısı olan **`dist/`** klasörünü doğrudan tarayıcıya sürükleyip bırakın.
3. Netlify anında ücretsiz HTTPS bağlantısı üretir. Git bağlantısı kullanırsanız build komutu `npm run build`, yayın dizini `dist` olmalıdır.

### Seçenek 3: GitHub Pages
1. Projeyi bir GitHub deposuna yükleyin (`main` dalı).
2. Depo ayarlarında **Settings → Pages → Source** bölümünü **GitHub Actions** olarak seçin.
3. `.github/workflows/deploy.yml` dosyasında `npm ci && npm run build` çalıştırıp `actions/upload-pages-artifact` ile `./dist` klasörünü yayınlayın.
4. Uygulama `https://<kullanici-adi>.github.io/<depo-adi>/` adresinde ücretsiz HTTPS ile açılır (`base: './'` ve `HashRouter` sayesinde alt yolda sorunsuz çalışır).

---

## Gizlilik Metni

**OtoTakip verilerinizi yalnızca kendi cihazınızda tutar.**

- **Sunucu ve Hesap Yoktur:** Uygulama kullanıcı hesabı oluşturmaz, oturum açma istemez ve arka uç sunucusu kullanmaz.
- **Yerel Depolama:** Girdiğiniz tüm araç bilgileri, yakıt ve masraf kayıtları, hatırlatmalar, ekspertiz işaretlemeleri, PDF/fotoğraf belgeleri ve tema tercihleri yalnızca tarayıcınızın yerel deposunda (**IndexedDB** ve **`localStorage`**) saklanır.
- **Sıfır Veri Aktarımı ve Sıfır İzleyici:** Hiçbir kişisel veri, analitik olayı veya belge üçüncü taraflara ya da uzak sunuculara gönderilmez; uygulama harici CDN veya uzak yazı tipi kullanmaz.
- **Yedekleme Sorumluluğu:** Tarayıcı verilerinin temizlenmesi veya cihaz değişikliği durumlarına karşı verilerinizi düzenli olarak **Ayarlar → Tam Yedek İndir (.zip)** seçeneğiyle yedeklemeniz önerilir.
