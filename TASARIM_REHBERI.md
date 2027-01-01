# ÇİFTLİK V3 — Tasarım Rehberi

Bu rehber, `AGENTS.md` Bölüm 9'un ayrıntılı halidir. Amaç: Figma tarzı, temiz ve modern bir yönetim paneli (dashboard) görünümünü tüm ekranlarda tutarlı korumak.

---

## 1. Teknoloji Seçimleri

| Alan | Seçim | Not |
|---|---|---|
| Stil | Tailwind CSS | Yalnızca token'lara bağlı sınıflar |
| Bileşen Temeli | shadcn/ui (Radix) | Bileşenler `src/shared/components/ui/` altına eklenir |
| Grafik | Apache ECharts (+ yerel SVG yedekleme) | Renkleri token'lardan alan ortak `EChartBox` sarmalayıcısı kullanılır |
| Tablo | TanStack Table + shadcn Table | Sıralama, filtre, sayfalama |
| İkon | Lucide | Başka ikon seti karıştırılmaz |
| Yazı Tipi | Geist | Tek yazı ailesi |

> Grafikler için tek ortak sarmalayıcı (`src/shared/components/ui/EChartBox.tsx`) kullanılır; tüm renkler CSS token'larından okunur ve canvas hatasında hafif yerel SVG yedeklemesine düşer.

---

## 2. Genel Düzen

- **Sol kenar çubuğu:** Daraltılabilir; modül menüsü (Hayvanlar, Yem, Finans, Sağlık vb.).
- **Üst bar:** Sayfa başlığı, arama, kullanıcı alanı.
- **İçerik alanı:** Kartlar (`Card`) ile bölümlenmiş; en üstte özet (KPI) kartları, altında grafik ve tablolar.
- **Öncelik:** Masaüstü öncelikli; mobilde kenar çubuğu çekmeceye (drawer) dönüşür, tablolar yatay kaydırılabilir olur.

---

## 3. Tasarım Token'ları

- Tüm renk, boşluk, köşe yuvarlaklığı ve gölge değerleri **tek yerde** (global CSS değişkenleri + Tailwind teması) tanımlanır.
- Bileşenlerde sabit renk kodu, piksel cinsinden rastgele boşluk ve rastgele gölge **yasaktır**.
- **Tema:** Yalnızca açık tema. Koyu tema şu an kapsam dışıdır; token yapısı ileride eklemeye uygun tutulur.

### Renk Rolleri

| Rol | Kullanım |
|---|---|
| `primary` | Yeşil; ana buton, aktif menü, vurgu |
| `neutral` | Gri tonlar; arka plan, kenarlık, metin |
| `success` | Başarılı durum (yeşil) |
| `warning` | Uyarı (sarı) |
| `danger` | Hata / silme (kırmızı) |
| `info` | Bilgi (mavi) |

> Kesin renk değerleri Figma/referans geldiğinde belirlenecek; o zamana kadar yer tutucu yeşil tonları kullanılır.

---

## 4. Bileşen Standartları

- **Kart:** Yumuşak köşe, ince kenarlık, hafif gölge; kart başına tek konu.
- **Buton:** Bir ekranda tek birincil (primary) buton; ikincil işlemler hayaletli (ghost/outline).
- **Form:** Etiket her alanın üstünde; hata mesajı alanın altında, Türkçe ve anlaşılır.
- **Durum Rozeti:** Renkli ikon + kısa metin (yalnızca renge güvenilmez).

---

## 5. Zorunlu Ekran Durumları

Her veri gösteren ekran ve bileşen şunları içerir:

1. **Yükleniyor:** Skeleton (dönen çark yerine içerik iskeleti).
2. **Boş Durum:** İkon + açıklama + yönlendirici eylem (örn. "İlk hayvanı ekle").
3. **Hata Durumu:** Anlaşılır Türkçe mesaj + "Tekrar dene" eylemi.

---

## 6. Geri Bildirim ve Açıklamalar

- **Toast:** Her işlem sonucu (kayıt, güncelleme, silme, hata) bildirilir; başarı yeşil, hata kırmızı, uyarı sarı ikonlu gösterilir.
- **Onay Penceresi:** Silme gibi geri alınamaz işlemlerde zorunlu; ne silineceği açıkça yazılır.
- **Bilgi (i) Simgesi:** Anlaşılması zor alan, hesaplama veya terim yanında "i" simgesi bulunur; üzerine gelince/dokununca kısa açıklama (tooltip/popover) gösterilir.
- **Renkli İkonlu Simgeler:** Durumlar (sağlıklı, uyarı, kritik vb.) renk + ikon ile birlikte gösterilir.

---

## 7. Türkçe Biçimler

| Veri | Biçim | Örnek |
|---|---|---|
| Tarih | `gg.aa.yyyy` | 28.12.2026 |
| Para | `₺` | ₺1.234,56 |
| Sayı | Binlik nokta, ondalık virgül | 1.234,56 |

Ortak biçimleyiciler `src/shared/utils/` altında tek yerde yazılır ve her yerde onlar kullanılır.

---

## 8. Referanslar

> Figma tasarımları ve örnek ekranlar sonraki sohbetlerde eklenecek. Geldiğinde bu bölüme bağlantı ve ekran notları işlenir, Bölüm 3'teki renk değerleri güncellenir.
