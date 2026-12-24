# 🎮 KaryaCode – Çocuklar İçin Eğitici Oyun Platformu

Çocukların dijital becerilerini (mouse, klavye, programlama) oyunlarla geliştirmesi için hazırlanmış, React ve Vite tabanlı ücretsiz eğitici oyun platformu.

**🌍 Yayın adresleri**: https://karyacode.com/ (Hostinger) ve https://gencserhat.github.io/karyacode/ (GitHub Pages)

## ✨ Oyunlar

Platformda üç kategoride toplam 14 oyun bulunur: 5 Mouse, 4 Klavye ve 5 Kodlama.

| Kategori | Oyunlar |
|----------|---------|
| 🖱️ Mouse | Robo Planet, Lumina – Kayıp Işık Krallığı, Chroma Studio, Peynir Avı, Derin Işık |
| ⌨️ Keyboard | Klavye Şehri, Kozmik Kurye, Lezzet Ekspresi, Balon Patlat |
| 💻 Kodlama | Robot Quest Academy, CodeShift, Robot Yolculuğu, KodiLab – Algoritma Macerası, Pofuduk’un Yıldız Rotası |

## 🚀 Hızlı Başlangıç

### Kurulum

Node.js 22.12 veya üzeri kullanın.

```sh
npm ci
npm run dev      # Geliştirme sunucusu
npm test         # Testleri çalıştır
npm run build    # Üretim build'i
npm run preview  # Build'i önizle
```

KodiLab'ın yerel Tailwind CSS dosyası `npm run build` sırasında yeniden oluşturulur. Oyun arayüzündeki Tailwind sınıflarını değiştirdikten sonra yalnızca bu dosyayı güncellemek için `npm run build:kodilab-css` çalıştırın. Oyun, Tailwind CDN'ine ihtiyaç duymaz.

## 📁 Proje Yapısı

```
karyacode/
├── src/
│   ├── app/              # Uygulama yapılandırması ve gezinme
│   ├── components/       # Paylaşılan componentler (GameCard, CoverImage vb.)
│   ├── features/         # Özellik modülleri (Home, Mouse, Keyboard, Coding, GamePlayer, About)
│   ├── config/           # Marka yapılandırması (brand.js)
│   ├── styles/           # Global stiller
│   └── main.jsx
├── public/
│   ├── games/            # Orijinal oyun dosyaları (HTML, CSS, JS)
│   │   ├── mouse/        # Mouse oyunları
│   │   ├── keyboard/     # Keyboard oyunları
│   │   └── coding/       # Kodlama oyunları
│   └── images/           # Kapak görselleri ve kategoriler
├── .github/
│   └── workflows/
│       └── deploy.yml    # GitHub Pages otomatik dağıtımı
├── tests/                # Test dosyaları
├── vite.config.js        # Vite yapılandırması (varsayılan base: '/')
├── package.json
└── AGENTS.md             # Mimari kurallar ve tasarım prensipleri
```

## 🏗️ Mimarisi

- **Feature-based**: Her oyun kategorisi (`Mouse`, `Keyboard`, `Coding`, `Home`, `GamePlayer`, `About`) ayrı feature modülü
- **Component-based**: Paylaşılan componentler (`GameCard`, `CoverImage`, `CategoryPage`, `Header`, `Footer`, `Button`) merkezi `src/components/`
- **CSS Modules**: Her component kendi stil dosyasına sahip
- **Responsive Design**: Site arayüzü farklı ekran boyutlarına uyum sağlar
- **Oyun Yönetimi**: Oyunlar orijinal dosyalarıyla `public/games/<kategori>/<oyun>/` altında bağımsız tutulur

## 🎯 Kategori ve Veri Yönetimi

- **Kategori Kaydı**: `src/app/categories.js` – Tüm kategoriler burada listelenir
- **Feature Verisi**: Her feature'ın `data.js` dosyasında kategori bilgileri ve oyun dizisi
  - `src/features/Mouse/data.js`
  - `src/features/Keyboard/data.js`
  - `src/features/Coding/data.js`
  - `src/features/Home/data.js` (Hero görseli)
- **Marka Yapılandırması**: `src/config/brand.js` – Site başlığı, açıklaması, logo

## 🌍 Dil desteği

Site ve 14 oyun Türkçe ve İngilizceyi destekler. URL'deki dil önceliklidir; kök adres Türkçe ana sayfayı ve dil seçimini gösterir. Dil değiştirilince aynı sayfanın diğer dildeki adresi açılır ve tercih yerel depolamada saklanır. Eski hash bağlantılarında kayıtlı tercih, yoksa tarayıcı dili kullanılır. Site çevirileri `src/i18n/tr.json` ve `src/i18n/en.json` dosyalarındadır. Oynatıcı seçili dili oyun URL'sine `lang=tr` veya `lang=en` olarak ekler. Oyunlar ortak `public/games/i18n.js` aracılığıyla bu parametreyi okur; bağımsız açıldıklarında parametre yoksa Türkçe kullanırlar.

Mouse, Klavye ve Kodlama kategorilerindeki oyunlarda Türkçe ve İngilizce oyun içi metinler bulunur. Yeni bir oyunun İngilizce çevirisi tamamlandığında ilgili kategori verisinde `supportsEnglish` işaretlenir; aksi takdirde İngilizce arayüzde oynatıcı bir uyarı gösterir. İngilizce oyun kapakları eklenene kadar mevcut kapaklar kullanılır.

## 🎨 Stil ve Tasarım

- **Renk Paletleri**: Çocuklara uygun, canlı renkler
- **CSS Modülleri**: Stil çakışmasını önlemek için scoped CSS
- **Global Stil**: `src/styles/` – Reset, tipografi, renk değişkenleri
- **Hover Animasyonları**: Smooth geçişler, interaktif geri bildirim

## 🌐 Yayınlama

### Hostinger

GitHub entegrasyonunda framework **Vite**, branch **main**, Node.js **22.x** (en az 22.12), kök dizin `./` ve paket yöneticisi **npm** kullanılır. Build komutu `npm run build`, çıktı dizini `dist`'tir. Varsayılan base `/` olduğundan çıktı alan adının kökünde (`https://karyacode.com/`) yayınlanır.

### GitHub Pages

`main` branch'ine push yapıldığında GitHub Actions (`deploy.yml`) bağımlılıkları kurar, testleri çalıştırır ve `npm run build -- --base=/karyacode/` komutuyla oluşturduğu `dist/` çıktısını `https://gencserhat.github.io/karyacode/` adresine dağıtır.

### Yerel doğrulama

```sh
npm run build
npm run preview                              # Hostinger: /
npm run build -- --base=/karyacode/
npm run preview -- --base=/karyacode/        # GitHub Pages: /karyacode/
```

Her build `dist/` içeriğini yeniden oluşturur; merkezi kategori ve oyun verilerindeki dil slug'larından 38 yerelleştirilmiş sayfa, kök sayfa ve `404.html` üretilir. Örneğin `/tr/oyunlar/derin-isik/` ve `/en/games/deep-glow/` aynı oyuna açılır. Yeni oyunlarda her iki dilin `slugs` alanı da tanımlanmalıdır. Eski `#/` bağlantıları JavaScript ile yeni adreslerine yönlendirilir. Oyun ve görseller Vite `BASE_URL` değerine göre yüklenir.

Statik sayfaların canonical ve karşılıklı `tr`/`en` hreflang bağlantıları her iki yayında da ana üretim adresini (`https://karyacode.com`) kullanır. Kök sayfanın canonical adresi ve ana sayfa grubunun `x-default` hedefi `/tr/` adresidir. `404.html` canonical veya hreflang içermez ve `noindex` olarak işaretlenir.

Build, aynı merkezi rotalardan tüm canonical sayfaları ve dil alternatiflerini içeren `sitemap.xml` üretir. Hostinger kök build'i ayrıca sitemap adresini duyuran `robots.txt` üretir. GitHub Pages build'indeki sitemap de ana domaine işaret eder; proje alt dizinindeki bir robots dosyası `github.io` domaininin kökündeki robots dosyasının yerini alamayacağından orada robots üretilmez.

Statik sunucu dizinlerde `index.html` sunmalı, bilinmeyen adreslere SPA fallback yerine HTTP 404 döndürmelidir; canlı Hostinger ve GitHub Pages davranışları dağıtımdan sonra doğrulanmalıdır. Ortak statik 404 HTML'i Türkçedir; JavaScript çalıştığında `/en/` altındaki hatalar İngilizce gösterilir. Vite preview SPA fallback uygulayabildiğinden gerçek 404 testi için statik HTTP sunucusu kullanın. Mevcut dil tercihi için `skillora-language` anahtarı korunur. Tarayıcı depolaması alan adına bağlı olduğundan GitHub Pages'teki mevcut dil tercihleri ve oyun kayıtları yeni alan adına otomatik taşınmaz.

## 📋 Oyun Dosya Yönetimi

Tüm oyunlar orijinal HTML, CSS ve JavaScript dosyalarıyla bağımsız olarak saklanmış olup, `GamePlayer` iframe bileşeni tarafından yüklenir:

```
public/games/
├── mouse/
│   ├── robo-planet/index.html
│   ├── lumina-2/index.html
│   ├── chroma-studio/index.html
│   ├── cheese-hunt/index.html
│   └── deep-glow/index.html
├── keyboard/
│   ├── klavye-sehri/index.html
│   ├── kozmik-kurye/index.html
│   ├── lezzet-ekspresi/index.html
│   └── balloon-pop/index.html
└── coding/
    ├── robot-quest/index.html
    ├── codeshift/index.html
    ├── robot-journey/index.html
    ├── kodilab/index.html
    └── tuylu-yolcu/index.html
```

## 📦 Teknoloji Stack

- **Frontend Framework**: React 19
- **Build Tool**: Vite 7
- **Routing**: Hash-based istemci tarafı yönlendirme
- **Styling**: CSS Modules + Global CSS
- **Testing**: Node.js built-in test runner
- **Hosting**: Hostinger ve GitHub Pages
- **CI/CD**: Hostinger GitHub entegrasyonu ve GitHub Actions

## 🔍 Test & Kalite Kontrol

```bash
npm test
```

Testler şunları doğrular:
- ✅ Marka metadata HTML'de doğru üretiliyor
- ✅ Kategori kaydı benzersiz ID'ler ve çalışan rotalar
- ✅ Oyun dosyaları ve kapak görselleri mevcut
- ✅ Tüm görseller yerel WebP veya PNG dosyaları
- ✅ Navigasyon linkleri çalışıyor
- ✅ Oynatıcı rotaları doğru çalışıyor
- ✅ Site ve oyun dil sözlükleri, dil seçimi ve klavye oyunlarının İngilizce kelime havuzları kontrol ediliyor
- ✅ KodiLab'ın 50 bölümü oyun motoruyla üç yıldızlı çözümler için doğrulanıyor

Bu testler tüm oyunların görsel ve etkileşimli tarayıcı kontrollerinin yerini tutmaz.

## 🤝 Katkıda Bulunma

1. Repository'yi fork et
2. Özellik branch'i oluştur (`git checkout -b feature/yeni-ozellik`)
3. Testleri çalıştır (`npm test`)
4. Değişiklikleri commit et
5. Pull Request oluştur

## 📝 Lisans

MIT Lisansı – Detaylar için LICENSE dosyasına bakın.

## 👤 Geliştirici

**Genc Serhat** – [@GencSerhat](https://github.com/GencSerhat)

---

Mimari kurallar ve tasarım prensipleri için [AGENTS.md](./AGENTS.md) dosyasına bakın.
