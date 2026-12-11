# Bilsay Enerji — Kurumsal Web Sitesi

Bilsay Enerji Mühendislik Ltd. Şti. kurumsal web sitesi.
[Astro](https://astro.build) ile geliştirilmiştir; statik olarak derlenir ve
Cloudflare Workers (Static Assets) üzerinde yayınlanır.

## Proje Yapısı

```
├── public/
│   └── assets/          # Logo ve tüm görseller (base64 yerine gerçek dosyalar)
├── src/
│   ├── components/      # Sayfa bölümleri: Header, Hero, Services, About,
│   │                    # Projects, References, Contact, Footer
│   ├── layouts/
│   │   └── BaseLayout.astro   # <head>, fontlar ve site JS'i (i18n dahil)
│   ├── pages/
│   │   └── index.astro        # Ana sayfa: bileşenleri birleştirir
│   └── styles/
│       └── global.css         # Tüm site stilleri (marka cilası dahil)
├── astro.config.mjs
└── package.json
```

## Yerelde Çalıştırma

```bash
npm install      # ilk kurulumda bir kez
npm run dev      # http://localhost:4321 adresinde canlı önizleme
npm run build    # dist/ klasörüne üretim çıktısı
npm run preview  # üretim çıktısını yerelde test et
```

## İçerik Güncelleme

- **Metinler (TR):** İlgili bileşen dosyasında düzenlenir (ör. Hakkımızda
  metni için `src/components/About.astro`). Türkçe metinler tek kaynaktır.
- **Metinler (EN):** İngilizce karşılıklar `src/layouts/BaseLayout.astro`
  içindeki `EN` sözlüğünde tutulur. Yeni metin eklerken elemana
  `data-i18n="anahtar"` verilir ve sözlüğe İngilizcesi eklenir.
- **Görseller:** `public/assets/` klasörüne konur, HTML'de `/assets/dosya.jpg`
  olarak bağlanır.
- **Renkler:** `src/styles/global.css` başındaki `:root` değişkenlerinden
  yönetilir (lacivert `--navy: #102040`, altın `--gold: #c8922c`).

## Yayınlama (Cloudflare Workers)

Site, Cloudflare'de **bilsay-website** adlı Worker projesi olarak yayınlanır
ve bu GitHub deposuna bağlıdır (Workers Builds).

- Ayar dosyası: `wrangler.jsonc` — derlenen `dist/` klasörünü statik site
  olarak yayınlar. İçindeki `name`, Cloudflare'deki proje adıyla aynı olmalıdır.
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Production branch: `main`
- Alan adları: `bilsayenerji.com`, `www.bilsayenerji.com`
  (Cloudflare → bilsay-website → Domains)

`main` dalına yapılan her `git push` sonrası site otomatik olarak derlenip
canlıya alınır. Diğer dallar yalnızca önizleme sürümü oluşturur. Derleme
durumu ve logları Cloudflare → bilsay-website → Deployments altında görülür.

## Yapılacaklar

- [ ] İletişim formunu gerçek bir gönderim servisine bağlamak
      (Cloudflare Pages Functions veya Formspree benzeri).
- [ ] Referans logolarını `public/assets/` içine indirip Wix bağlantılarından
      kurtarmak (Header'daki logo gibi).
- [ ] Ölü CSS kurallarını temizlemek (kaldırılan bölümlerden kalanlar).
