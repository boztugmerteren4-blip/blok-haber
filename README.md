# Blok Haber

Mobil uyumlu Roblox haberleri ve etkinlik takvimi.

## Otomatik yenileme

GitHub Actions workflow'u gunde dort kez Roblox Developer Forum duyurularini ve Roblox Creator Events sayfasindaki gelecek etkinlikleri kontrol eder. Degisiklik varsa `news.json` ve `events.json` dosyalarini yeniler. GitHub Pages bu commit'ten sonra siteyi yeniden yayinlar. Takvimdeki secili oyun etkinlikleri resmi oyun sayfasina baglanir ve manuel olarak kontrol edilmelidir.

Workflow: `.github/workflows/refresh-roblox.yml`
Guncelleyici: `scripts/update_sources.py`

Ilk kez etkinlestirmek icin bu dosyalar `main` dalina yuklenmeli ve GitHub Actions etkin olmalidir.


Brookhaven promo animation: brookhaven-intro.svg (self-contained animated vector, not game footage).
