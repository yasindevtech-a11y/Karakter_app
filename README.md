# Konuşan Karakter

Bir karakter resmi ve ses dosyasından konuşan, yürüyen, sahne değiştiren çizgi karakter videosu yapan Android uygulaması. Tamamen telefonda çalışır, internet ve ücretli servis gerekmez.

## APK'yı GitHub'da derleme

1. github.com'da yeni bir depo (repository) oluştur.
2. Bu klasörün **içindekileri** (`www`, `.github`, `package.json`, `capacitor.config.json`, `.gitignore`) depoya yükle. `.github` klasörü mutlaka yüklenmeli, derlemeyi o başlatır. Bilgisayardan yüklemek en kolayı: depo sayfasında **Add file > Upload files**, klasörleri sürükle bırak.
3. Yükleme bitince depoda **Actions** sekmesine gir. **APK Derle** işi kendiliğinden başlar (yaklaşık 5-10 dakika).
4. İş yeşil olunca iş sayfasının altındaki **Artifacts** bölümünden `konusan-karakter-apk` dosyasını indir, zip'ten çıkan `app-debug.apk` dosyasını telefonuna at.
5. Telefonda APK'ya dokun. "Bilinmeyen kaynaklardan yükleme" izni istenirse ver.

Sonradan bir dosyayı değiştirip yüklediğinde APK kendiliğinden yeniden derlenir.

## Telefonda denemeden önce bilgisayarda deneme

```
python3 -m http.server -d www 8080
```

Sonra tarayıcıda `http://localhost:8080` adresini aç.

## Bölümler (dosya yapısı)

| Dosya | Görevi |
| --- | --- |
| `www/index.html`, `www/css/style.css` | Arayüz: alttaki 4 sekme (Karakter, Sahne, Ses, Video) |
| `www/js/state.js` | Ortak durum ve yardımcı fonksiyonlar |
| `www/js/character.js` | Kafa resmi, gövde, kol-bacak, yürüme döngüsü, ağız şekilleri, göz kırpma |
| `www/js/scenes.js` | Park, sokak, oda, gece, deniz sahneleri, kendi arka planların, sahne geçişi |
| `www/js/audio.js` | Ses analizi (ağız şekli seçimi), örnek ses, yazıdan konuşturma |
| `www/js/editor.js` | Ağız ve göz yerini resme dokunarak ayarlama |
| `www/js/recorder.js` | Videoya kaydetme, paylaşma menüsü |
| `www/js/app.js` | Hepsini bağlayan ana döngü |
| `.github/workflows/build-apk.yml` | GitHub'da APK derleme tarifi |
| `capacitor.config.json`, `package.json` | Web uygulamasını Android uygulamasına saran Capacitor ayarları |

Yeni bir özellik eklemek için ilgili modülü düzenlemen yeterli. Örneğin yeni bir sahne `scenes.js` içindeki `list` dizisine bir çizim fonksiyonu eklenerek yapılır.

## Özellikler

- Resimden konuşan karakter: ağız sesin şiddetine ve tonuna göre açılır, yuvarlaklaşır veya genişler.
- Göz kırpma, baş hareketi, konuşurken el hareketi.
- Gövde, kol ve bacak ekleme, yürüme animasyonu. İki yürüme biçimi: arka plan kayar, ya da karakter ekranda gidip gelir.
- 5 hazır sahne, kendi arka plan resimlerin, otomatik sahne değişimi.
- Dikey, kare, yatay video boyutu.
- Videoya kaydetme ve telefonun paylaşma menüsüyle kaydetme.
- Yazıdan konuşturma (telefonun kendi sesiyle, sadece önizleme).

## Sınırları

- Yürüme, kafa resminin altına çizilen basit bir gövdeyle yapılır. Karakterin kendi çizili vücudu varsa onun bacakları hareket etmez.
- Ağız basit şekillerle çizilir (açık, yuvarlak, geniş), harf harf dudak senkronu yoktur.
- Yazıdan konuşturma sesi videoya kaydedilemez.
- Derlenen APK "debug" sürümüdür, kendi kullanımın için uygundur. Google Play'e koymak için imzalı sürüm gerekir.
