/**
 * Uygulama arayüzünde kullanılan tüm sabit Türkçe metinler.
 * Ne yapar: Başlıklar, düğmeler, boş durumlar, hata mesajları, belge/ekspertiz/yedekleme ve gizlilik metinlerini tek yerde toplar.
 * Neye bağlı: Bağımlılığı yoktur.
 * Nasıl çalışır: Sayfa ve bileşenler sabit metinleri doğrudan bu nesneden okur.
 */

export const METINLER = {
  genel: {
    yukleniyor: 'Veriler yükleniyor...',
    tekrarDene: 'Tekrar Dene',
    iptal: 'İptal',
    kaydet: 'Kaydet',
    guncelle: 'Güncelle',
    sil: 'Sil',
    duzenle: 'Düzenle',
    geri: 'Geri',
    kapat: 'Kapat',
    indir: 'İndir',
    ac: 'Aç',
    hizliEkleEtiket: 'Hızlı kayıt ekle',
    hizliIslemBaslik: 'Yeni Kayıt Ekle',
    hizliIslemAciklama: 'Yapmak istediğiniz işlemi seçin.',
    onceAracEkleyin: 'Kayıt eklemek için önce en az bir araç eklemelisiniz.',
    ayarlarAc: 'Ayarları aç',
    ikinciAsamaRozet: '2. Aşamada',
    ucuncuAsamaRozet: '3. Aşamada',
    beklenmeyenHata:
      'İşlem sırasında beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.',
    plakasiz: 'Plaka girilmedi',
    tumAraclar: 'Tüm Araçlar',
    tumKategoriler: 'Tüm Kategoriler',
    kaydediliyor: 'Kaydediliyor...',
    siliniyor: 'Siliniyor...',
    hazirlaniyor: 'Hazırlanıyor...',
  },
  anaSayfa: {
    baslik: 'Ana Sayfa',
    altBaslik:
      'Araçlarınızın genel durumuna, harcamalarına ve hatırlatmalarına hızlıca göz atın.',
    seciliAracEtiket: 'Seçili Araç',
    detayaGit: 'Araç Detayına Git',
    garajaGit: 'Tüm Garajı Gör',
    bosBaslik: 'Henüz kayıtlı aracınız yok',
    bosAciklama:
      'Yakıt, bakım, masraf ve önemli tarihleri takip etmeye başlamak için ilk aracınızı ekleyin.',
    bosDugme: 'İlk Aracını Ekle',
    buAyHarcamaBaslik: 'Bu Ayın Harcaması',
    buAyMasrafAlt: 'Bu ayki masraf toplamı',
    tuketimBaslik: 'Yakıt Tüketimi ve Maliyet',
    genelOrtalamaEtiket: 'Genel Ortalama',
    sonDolumEtiket: 'Son Dolum Aralığı',
    hatirlatmalarBaslik: 'Yaklaşan ve Geciken Hatırlatmalar',
    hatirlatmalarBos: 'Yaklaşan veya geciken hatırlatmanız bulunmuyor.',
    sonKayitlarBaslik: 'Son Kayıtlar',
    tumKayitlariGor: 'Tüm Kayıtları Gör',
    sonKayitlarBosBaslik: 'Bu araç için henüz kayıt yok',
    sonKayitlarBosAciklama:
      'Yakıt alımı veya bakım/masraf kaydı ekleyerek harcamalarınızı izlemeye başlayın.',
    yakitEkleDugme: 'Yakıt Ekle',
    masrafEkleDugme: 'Masraf Ekle',
  },
  garajim: {
    baslik: 'Garajım',
    altBaslik:
      'Tüm araçlarınızı görüntüleyin; bir araca girerek bilgilerini ve işlemlerini yönetin.',
    yeniAracDugme: 'Araç Ekle',
    seciliRozet: 'Seçili',
    seciliYap: 'Varsayılan Yap',
    seciliDurum: 'Varsayılan Araç',
    bosBaslik: 'Garajınız şimdilik boş',
    bosAciklama:
      'Tüm araçlarınız burada listelenir. İstediğiniz araca dokunarak doğrudan o araç için işlem yapabilirsiniz.',
    bosDugme: 'Yeni Araç Ekle',
    silmeBaslik: 'Aracı silmek istiyor musunuz?',
    silmeUyariGenel:
      'Bu işlem geri alınamaz. Araçla birlikte tüm yakıt, masraf, hatırlatma, ekspertiz ve belge kayıtları kalıcı olarak silinir.',
    silmeOnayDugme: 'Kalıcı Olarak Sil',
    siliniyor: 'Siliniyor...',
    formYeniBaslik: 'Yeni Araç Ekle',
    formYeniAciklama:
      'Aracınızın temel bilgilerini girin. Tüm veriler yalnızca cihazınızda saklanır.',
    formDuzenleBaslik: 'Aracı Düzenle',
    formDuzenleAciklama: 'Araç bilgilerini güncelleyin ve kaydedin.',
    kaydediliyor: 'Kaydediliyor...',
    aracBulunamadiBaslik: 'Araç bulunamadı',
    aracBulunamadiAciklama:
      'Aradığınız araç silinmiş olabilir veya bağlantı geçersizdir.',
    garajaDon: 'Garajıma Dön',
    detayIslemlerBaslik: 'Bu Araç İçin Kayıtlar, Belgeler ve Ekspertiz',
    detayIslemlerAltBaslik:
      'Yakıt alımlarını, masrafları, hatırlatmaları, belgeleri ve ekspertiz durumunu doğrudan bu araç üzerinden yönetin.',
    pdfIndir: 'Geçmişi PDF İndir',
    aramaYerTutucu: 'Marka, model veya plaka ara...',
    tumYakitlar: 'Tüm Yakıtlar',
    tumKasalar: 'Tüm Kasa Tipleri',
    filtreBosBaslik: 'Aramanıza uygun araç bulunamadı',
    filtreBosAciklama:
      'Arama metnini veya filtre seçimlerinizi temizleyerek tüm araçlarınızı görebilirsiniz.',
    filtreTemizle: 'Filtreleri Temizle',
    gorunumKart: 'Kart Görünümü',
    gorunumListe: 'Liste Görünümü',
  },
  aracForm: {
    markaEtiket: 'Marka',
    markaYerTutucu: 'Örn. Renault, Toyota, Volkswagen',
    modelEtiket: 'Model',
    modelYerTutucu: 'Örn. Clio, Corolla, Golf',
    yilEtiket: 'Model Yılı',
    yilYerTutucu: 'Örn. 2021',
    plakaEtiket: 'Plaka (İsteğe Bağlı)',
    plakaYerTutucu: 'Örn. 34 ABC 123',
    plakaYardim: 'Girilirse otomatik büyük harfe çevrilir (ör. 34 ABC 123).',
    yakitTuruEtiket: 'Yakıt Türü',
    yakitTuruYerTutucu: 'Yakıt türü seçin',
    guncelKmEtiket: 'Güncel Kilometre',
    guncelKmYerTutucu: 'Örn. 85400',
    kasaTipiEtiket: 'Kasa Tipi',
    kasaTipiYerTutucu: 'Kasa tipi seçin',
    renkEtiket: 'Araç Rengi',
    fotografEtiket: 'Araç Fotoğrafı (İsteğe Bağlı)',
    fotografYardim:
      'Fotoğraf cihaz içinde otomatik optimize edilerek yerel olarak saklanır.',
    fotografSec: 'Fotoğraf Seç',
    fotografDegistir: 'Değiştir',
    fotografKaldir: 'Kaldır',
  },
  kayitlar: {
    baslik: 'Kayıtlar',
    altBaslik:
      'Yakıt, masraf ve hatırlatma kayıtlarınızı filtreleyin, düzenleyin ve dışa aktarın.',
    yakitEkle: 'Yakıt Ekle',
    masrafEkle: 'Masraf Ekle',
    hatirlatmaEkle: 'Hatırlatma Ekle',
    csvIndir: 'CSV İndir',
    yakitYeniBaslik: 'Yakıt Kaydı Ekle',
    yakitDuzenleBaslik: 'Yakıt Kaydını Düzenle',
    yakitFormAciklama:
      'Girilen kilometre aracın güncel kilometresinden büyükse araç kilometresi otomatik güncellenir.',
    masrafYeniBaslik: 'Masraf Kaydı Ekle',
    masrafDuzenleBaslik: 'Masraf Kaydını Düzenle',
    masrafFormAciklama:
      'Bakım, yağ, lastik, tamir, sigorta veya diğer harcamalarınızı kaydedin.',
    silmeYakitBaslik: 'Yakıt kaydını silmek istiyor musunuz?',
    silmeYakitAciklama:
      'Bu yakıt kaydı kalıcı olarak silinecek ve tüketim hesaplaması yeniden güncellenecektir.',
    silmeMasrafBaslik: 'Masraf kaydını silmek istiyor musunuz?',
    silmeMasrafAciklama:
      'Bu masraf kaydı kalıcı olarak silinecek ve rapor toplamları güncellenecektir.',
    bosBaslik: 'Seçili filtrelere uygun kayıt bulunmuyor',
    bosAciklama:
      'Yeni bir yakıt alımı, masraf veya hatırlatma ekleyerek araç geçmişinizi oluşturabilirsiniz.',
    aracsizBaslik: 'Kayıt eklemek için önce araç ekleyin',
    aracsizAciklama:
      'Yakıt, masraf ve hatırlatma kayıtları bir araca bağlı tutulur. Garajım bölümünden ilk aracınızı ekleyin.',
    aracsizDugme: 'Garajıma Git',
    tamDepoRozet: 'Tam Depo',
    yarimDolumRozet: 'Yarım Dolum',
  },
  hatirlatmalar: {
    yeniBaslik: 'Hatırlatma Ekle',
    duzenleBaslik: 'Hatırlatmayı Düzenle',
    formAciklama:
      'Tarihe veya kilometreye göre hatırlatma oluşturun (en az biri zorunludur).',
    silmeBaslik: 'Hatırlatmayı silmek istiyor musunuz?',
    silmeAciklama: 'Bu hatırlatma kalıcı olarak silinecektir.',
    takvimeEkle: 'Takvime Ekle',
    tamamlandiIsaretle: 'Tamamlandı',
    geriAl: 'Geri Al',
    bosBaslik: 'Henüz hatırlatma eklenmemiş',
    bosAciklama:
      'Sigorta, kasko, muayene veya yağ değişimi tarih ve kilometrelerinizi ekleyerek gecikmeleri önleyin.',
    durumGecikti: 'Gecikti',
    durumAcil: 'Son 7 Gün',
    durumYaklasiyor: 'Yaklaşıyor',
    durumPlanlandi: 'Planlandı',
    durumTamamlandi: 'Tamamlandı',
  },
  belgeler: {
    ekleDugme: 'Belge Ekle',
    yeniBaslik: 'Belge Ekle (PDF veya Fotoğraf)',
    formAciklama:
      'Dosyalar yalnızca cihazınızdaki IndexedDB deposunda saklanır ve internet olmadan açılabilir. En fazla 10 MB.',
    silmeBaslik: 'Belgeyi silmek istiyor musunuz?',
    silmeAciklama: 'Bu belge dosyası cihazınızdan kalıcı olarak silinecektir.',
    bosBaslik: 'Bu araç için belge eklenmemiş',
    bosAciklama:
      'Poliçe, bakım fişi, ruhsat fotoğrafı veya diğer PDF belgelerinizi internetsiz erişmek için ekleyebilirsiniz.',
    boyutAsildiHata:
      'Dosya boyutu 10 MB sınırını aşıyor. Lütfen daha küçük bir PDF veya fotoğraf seçin.',
    gecersizTurHata:
      'Yalnızca PDF, JPEG, PNG veya WebP formatındaki dosyalar eklenebilir.',
    depolamaDoluHata:
      'Cihaz tarayıcı depolama alanı dolu. Eski belgeleri silebilir veya önce yedek alıp cihazınızda yer açabilirsiniz.',
    onizleBaslik: 'Belge Önizleme',
  },
  ekspertiz: {
    baslik: 'Detaylı Araç Ekspertizi',
    aciklama:
      'Şema üzerindeki 13 kaporta parçasına dokunarak durum, boya kalınlığı (mikron) ve not ekleyin; alt sekmelerden motor, şasi/podye ve alt takım kontrollerini takip edin.',
    seciliParcaEtiket: 'Seçili Kaporta Parçası',
    tumOrijinalNot: 'Tüm 13 kaporta parçası şu an orijinal olarak işaretli.',
    mikronIpucu:
      'Boya kalınlığı (µm): Genellikle 90–140 µm fabrika çıkışı orijinal boya, 150–250 µm tek kat yeniden boyama, 250+ µm ise macun/kalın işlem göstergesidir.',
    puanIpucu:
      'Kondisyon Puanı (0–100): 13 kaporta parçasının durumu ile şasi, podye ve motor kontrol sonuçlarının yerel ağırlıklı özetidir. Yalnızca bilgilendirme amaçlıdır.',
    tramerIpucu:
      'Tramer (SBM) hasar kaydı toplam tutarı, aracın sigorta kayıtlarına yansıyan hasar geçmişini not etmek için kullanılır.',
    raporBilgisiKaydedildi: 'Ekspertiz rapor bilgileri kaydedildi.',
    parcaKaydedildi: 'Parça ekspertiz bilgisi güncellendi.',
    kontrolKaydedildi: 'Kontrol kalemi güncellendi.',
  },
  ipuclari: {
    tuketimHesap:
      'Tüketim yalnızca iki "Tam Depo" dolum arasındaki gerçek km farkı ve bu aralıkta alınan toplam yakıt (aradaki yarım dolumlar dahil) üzerinden hesaplanır.',
    garajHarcama:
      'İçinde bulunduğunuz takvim ayındaki tüm araçlara ait toplam yakıt ve masraf kayıtlarının toplamıdır.',
  },
  toast: {
    aracEklendi: 'Yeni araç garajınıza eklendi.',
    aracGuncellendi: 'Araç bilgileri güncellendi.',
    aracSilindi: 'Araç ve bağlı kayıtları kalıcı olarak silindi.',
    varsayilanDegisti: 'Varsayılan aktif araç güncellendi.',
    yakitKaydedildi: 'Yakıt kaydı kaydedildi.',
    masrafKaydedildi: 'Masraf kaydı kaydedildi.',
    hatirlatmaKaydedildi: 'Hatırlatma kaydedildi.',
    belgeKaydedildi: 'Belge cihazınıza kaydedildi.',
    kayitSilindi: 'Kayıt kalıcı olarak silindi.',
    pdfHazir: 'Araç geçmişi PDF raporu indirildi.',
  },
  tuketim: {
    yetersizKayit:
      'Tüketim ve km başı yakıt maliyeti hesabı için en az 2 tam depo dolum kaydı gereklidir.',
    tekTamDolum:
      'Henüz yalnızca 1 tam depo kaydı var. Bir sonraki tam dolum eklendiğinde aradaki yarım dolumlarla birlikte tüketim hesaplanacaktır.',
    sifirKm:
      'İki tam dolum arasındaki kilometre farkı 0 km olduğu için tüketim hesaplanamadı. Lütfen kilometre değerlerini kontrol edin.',
    geriyeGidenKm:
      'Kilometre değeri önceki yakıt kaydına göre geriye gittiği için bu aralıkta tüketim hesaplanamadı. Lütfen kayıtların tarih ve km değerlerini kontrol edin.',
  },
  raporlar: {
    baslik: 'Raporlar',
    altBaslik:
      'Aylık ve yıllık masraf harcamaları, kategori dağılımı ve yakıt tüketim trendleri.',
    harcamaBaslik: 'Harcama Grafiği (Masraflar)',
    harcamaAltBaslik: 'Aylık ve yıllık masraf toplamlarını karşılaştırın.',
    aylikSekme: 'Aylık',
    yillikSekme: 'Yıllık',
    kategoriBaslik: 'Masraf Kategori Dağılımı',
    kategoriAltBaslik:
      'Yalnızca masraf kategorilerinin (bakım, yağ, lastik, tamir, sigorta, diğer) payı gösterilir.',
    tuketimBaslik: 'Yakıt Tüketim Grafiği',
    tuketimAltBaslik:
      'İki tam dolum arasındaki 100 km başına yakıt tüketimi (L/100 km) ve km başı maliyet.',
    bosMasrafBaslik: 'Henüz masraf verisi bulunmuyor',
    bosMasrafAciklama:
      'Bakım, yağ, lastik, tamir veya sigorta kaydı ekledikçe harcama ve kategori grafikleri burada oluşacaktır.',
    bosAracBaslik: 'Raporları görmek için önce araç ekleyin',
    bosAracAciklama:
      'Garajınıza araç ekleyip yakıt ve masraf kayıtları girdikçe grafikler otomatik hazırlanır.',
    bosDugme: 'Garajıma Git',
  },
  yedekleme: {
    baslik: 'Yedekleme ve Geri Yükleme (ZIP)',
    aciklama:
      'Tüm araçlarınızı, yakıt/masraf kayıtlarınızı, hatırlatmalarınızı, ekspertiz durumunu ve belge dosyalarınızı tek bir ZIP dosyasına yedekleyin.',
    yedekAlDugme: 'Tam Yedek İndir (.zip)',
    geriYukleDugme: 'Yedekten Geri Yükle (.zip)',
    onayBaslik: 'Yedekten geri yüklemeyi onaylıyor musunuz?',
    onayAciklama:
      'Mevcut tüm verileriniz silinecek ve seçtiğiniz yedek dosyasındaki veriler tek işlemde yüklenecektir. Hata olursa mevcut verileriniz korunur.',
    onayDugme: 'Evet, Geri Yükle',
    basariliYedek: 'ZIP yedek dosyası başarıyla indirildi.',
    basariliGeriYukle: 'Yedek dosyası eksiksiz olarak geri yüklendi.',
    bozukZipHata:
      'Seçilen dosya geçerli bir OtoTakip ZIP yedeği değil. Mevcut verileriniz değiştirilmedi.',
    eksikJsonHata:
      'ZIP arşivi içinde yedek.json dosyası bulunamadı. Mevcut verileriniz değiştirilmedi.',
    uyumsuzSurumHata:
      'Bu yedek dosyasının şema sürümü bu uygulama sürümüyle uyumlu değil. Mevcut verileriniz değiştirilmedi.',
    eksikBelgeDosyasiHata:
      'Yedek içindeki bir veya daha fazla belge dosyası eksik. Mevcut verileriniz değiştirilmedi.',
    hatirlatmaBaslik: 'Yedek almayı unutmayın',
    hatirlatmaHicAlinmadi:
      'Verileriniz yalnızca bu cihazda saklanır. Veri kaybını önlemek için ilk ZIP yedeğinizi almanız önerilir.',
    hatirlatmaGecikti:
      'Son yedeğinizin üzerinden 30 günden fazla zaman geçti. Güncel bir ZIP yedeği indirmeniz önerilir.',
    simdiYedekle: 'Ayarlardan Yedekle',
  },
  disaAktar: {
    baslik: 'Veri Dışa Aktarma (CSV ve PDF)',
    aciklama:
      'Tüm kayıtlarınızı Excel uyumlu CSV olarak veya seçtiğiniz aracın geçmişini Türkçe destekli PDF raporu olarak indirin.',
    csvDugme: 'Kayıtları CSV İndir',
    pdfDugme: 'Araç Geçmişi PDF İndir',
  },
  bildirimler: {
    yeniSurumBaslik: 'Yeni sürüm hazır',
    yeniSurumAciklama:
      'OtoTakip güncellendi. En son iyileştirmeleri kullanmak için uygulamayı yenileyin.',
    guncelleDugme: 'Güncelle',
    iosBaslik: 'iPhone Ana Ekranına Ekleyin',
    iosAciklama:
      'Safari alt çubuğundaki Paylaş simgesine dokunup "Ana Ekrana Ekle" seçeneğini seçerseniz OtoTakip tam ekran ve internetsiz bir uygulama gibi çalışır.',
  },
  ayarlar: {
    baslik: 'Ayarlar',
    altBaslik: 'Tema, yedekleme, dışa aktarma, depolama ve gizlilik ayarlarınız.',
    temaBaslik: 'Görünüm Teması',
    temaAciklama: 'Açık, koyu veya cihazınızın sistem temasını seçin.',
    depolamaBaslik: 'Kalıcı Depolama ve Gizlilik',
    depolamaAciklama:
      'OtoTakip verilerinizi yalnızca bu cihazın tarayıcı deposunda (IndexedDB) saklar. Hesap oluşturmaz, sunucuya veri göndermez ve internetsiz çalışır.',
    gizlilikMetni:
      'Gizlilik Taahhüdü: Tüm araç, yakıt, masraf, hatırlatma, ekspertiz ve belge verileriniz %100 cihazınızda kalır. Hiçbir veri üçüncü taraflara veya uzak sunuculara aktarılmaz; verilerinizin kontrolü ve yedeklemesi tamamen sizdedir.',
    kaliciDepolamaIstek: 'Kalıcı Depolama İzni İste',
    kaliciAktif: 'Kalıcı depolama etkin',
    kaliciPasif: 'Tarayıcı yönetimli (izin önerilir)',
    cevrimiciDurum: 'Çevrimiçi',
    cevrimdisiDurum: 'Çevrimdışı (Yerel Mod)',
  },
} as const;
