# Blok Haber

Mobil uyumlu, Türkçe Roblox topluluk haber ve etkinlik sitesi.

## Özellikler

- Arama ve yer imlerine kaydetme
- Açık/koyu görünüm ve mobil gezinme menüsü
- Roblox Developer Forum duyurularını ve Roblox Creator etkinliklerini günde dört kez kontrol eden GitHub Actions akışı
- Haftanın oyunu için özgün, animasyonlu SVG tanıtım alanı
- Kaynak bağlantıları ve Google için sitemap/robots dosyaları

## Otomatik yenileme

Workflow: `.github/workflows/refresh-roblox.yml`
Güncelleyici: `scripts/update_sources.py`

GitHub Actions değişiklik bulduğunda `news.json` ve `events.json` dosyalarını günceller. GitHub Pages sonraki commit'ten sonra siteyi yeniden yayımlar. Oyunlara özel etkinlikler değişebileceğinden kartlardaki resmi oyun sayfasını kontrol et.

## Dosyalar

`index.html`, `style.css`, `script.js`, `news.json`, `events.json`, `favicon.svg`, `robots.txt`, `sitemap.xml`, `brookhaven-intro.svg`
