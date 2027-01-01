# OtoTakip — Geliştirme Kuralları (AGENTS.md)

Bu dosya, **OtoTakip** araç takip web uygulamasının (PWA) tüm geliştirme aşamalarında zorunlu olarak uyulması gereken mimari ve kod kalite kurallarını tanımlar.

## 1. Uygulama Kapsamı ve Kısıtlar
- Uygulama tamamen yerel çalışır: kullanıcı hesabı ve uzak sunucu yoktur, tüm veriler cihazda (IndexedDB / `localStorage`) tutulur.
- İlk açılıştan sonra internetsiz (çevrimdışı) çalışır.
- Arayüz ve kod yorumları **Türkçe**dir.
- **Kapsam dışı (kesinlikle eklenmeyecek):** Yapay zeka, OBD bağlantısı, araç değerleme, forum, akaryakıt fiyatı çekme ve yakındaki yardım özellikleri.
- **Sıfır dış kaynak (CDN yasağı):** Hiçbir CDN, uzak betik veya uzak yazı tipi kullanılmaz; yazı tipleri ve ikonlar dahil tüm varlıklar uygulamayla birlikte paketlenir.

## 2. Klasör ve Katman Mimarisi
- `src/pages/`: Her sayfa ayrı dosyada tanımlanır. Sayfalar yalnızca düzeni (layout) ve alt bölüm bileşenlerini bir araya getirir; iş mantığı veya uzun içerik barındırmaz.
- `src/features/`: Sayfaların alan (domain) bölümleri, formları ve sağlayıcıları (context) burada ayrı bileşenler olarak yer alır.
- `src/components/`: Yeniden kullanılabilir tasarım sistemi (`ui/`), ortak yardımcı bileşenler (`common/`) ve uygulama kabuğu (`layout/`) burada yer alır.
- `src/core/`: Tüm ortak değerler (yakıt türleri, masraf kategorileri, hatırlatma ve belge türleri, tema/renk token referansları, rota yolları, metin sabitleri, doğrulama şemaları ve TypeScript tipleri) **yalnızca burada bir kez** tanımlanır.
- `src/data/`: Dexie.js veritabanı şeması (`db.ts`), veri erişim fonksiyonları ve `localStorage` tercih yardımcıları yalnızca burada bulunur. **Bileşenler ve sayfalar veritabanına (`db`) doğrudan erişmez**; yalnızca `src/data` dışa aktarımlarını kullanır.
- `src/calc/`: Veritabanından bağımsız, saf (pure) hesaplama ve biçimlendirme fonksiyonları burada bulunur.
- `public/`: Yerel PWA ikonları ve statik varlıklar burada saklanır.

## 3. Kod Kalitesi ve Yorum Standardı
- **TypeScript Strict:** `strict: true` etkindir; `any` tipi kesinlikle kullanılmaz.
- **Türkçe Dokümantasyon Yorumları:** Her fonksiyonun ve React bileşeninin üstünde kısa Türkçe yorum bulunmalıdır. Yorum şu üç soruyu net biçimde yanıtlar:
  - **Ne yapar:** Fonksiyonun veya bileşenin amacı.
  - **Neye bağlı:** Kullandığı props, parametreler, veri/hesap fonksiyonları veya bağlamlar.
  - **Nasıl çalışır:** Temel çalışma adımları veya yan etkileri.
- **Kapsamlı Değişiklik Disiplini:** Değişiklik istendiğinde yalnızca ilgili koda dokunulur; gereksiz yeniden düzenleme yapılmaz. Her işin sonunda değişen dosyalar ve fonksiyonlar açıkça listelenir.

## 4. Tasarım ve Erişilebilirlik İlkeleri
- Mobil öncelikli, sade ve modern tasarım; yuvarlak köşeli kartlar, bol boşluk, tek vurgu rengi (Okyanus Mavisi).
- Açık ve koyu tema desteklenir; varsayılan sistem ayarıdır ve Ayarlar sayfasından değiştirilebilir.
- Tüm etkileşimli öğelerde en az `44px × 44px` dokunma alanı, yüksek renk kontrastı, tam klavye erişilebilirliği ve yumuşak kısa geçişler sağlanır.
- 360 px ekran genişliğinde yatay kaydırma olmamalıdır.
- Her liste görünümünde boş durum (metin + aksiyon düğmesi), yükleme durumu ve hata durumu eksiksiz uygulanır.
