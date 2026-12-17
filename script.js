(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const safeUrl = (value, hosts) => {
    try { const url = new URL(value); return url.protocol === "https:" && hosts.includes(url.hostname) ? url.href : null; }
    catch { return null; }
  };
  const formatDate = value => {
    if (!value) return "Tarih belirtilmedi";
    const date = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Berlin" }).format(date);
  };
  const savedKey = "blok-haber:saved";
  let saved = new Set();
  try { saved = new Set(JSON.parse(localStorage.getItem(savedKey) || "[]")); } catch {}
  let stories = [];
  let activeNewsFilter = "all";
  let activeEventFilter = "all";
  let toastTimer;
  const showToast = message => {
    const toast = $("#toast"); toast.textContent = message; toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  };
  const saveBookmarks = () => {
    try { localStorage.setItem(savedKey, JSON.stringify([...saved])); } catch {}
    $("#saved-count").textContent = String(saved.size);
  };
  saveBookmarks();

  const newsRoot = $("#auto-news-list"), newsStatus = $("#news-status"), search = $("#news-search");
  const renderNews = () => {
    const query = search.value.trim().toLocaleLowerCase("tr-TR");
    const visible = stories.filter(item => {
      const matchesSaved = activeNewsFilter !== "saved" || saved.has(item.url);
      return matchesSaved && `${item.title || ""} ${item.summary || ""}`.toLocaleLowerCase("tr-TR").includes(query);
    });
    newsRoot.replaceChildren();
    if (!visible.length) {
      const empty = document.createElement("div"); empty.className = "empty-state";
      empty.textContent = activeNewsFilter === "saved" ? "Henüz haber kaydetmedin. Bir haberdeki yer imi düğmesine bas." : "Bu aramayla eşleşen haber yok.";
      newsRoot.append(empty); newsStatus.textContent = "0 sonuç"; return;
    }
    visible.forEach(item => {
      const url = safeUrl(item.url, ["devforum.roblox.com"]); if (!url) return;
      const card = document.createElement("article"); card.className = "news-card";
      const top = document.createElement("div"); top.className = "news-card-top";
      const meta = document.createElement("div"); meta.className = "story-meta";
      const badge = document.createElement("span"); badge.className = "category-pill"; badge.textContent = "RESMÎ DUYURU";
      const date = document.createElement("time"); date.textContent = formatDate(item.date); meta.append(badge, date);
      const bookmark = document.createElement("button"); bookmark.type = "button"; bookmark.className = "bookmark-button";
      const isSaved = saved.has(url); bookmark.setAttribute("aria-label", isSaved ? "Haberi kayıtlardan çıkar" : "Haberi kaydet"); bookmark.setAttribute("aria-pressed", String(isSaved)); bookmark.textContent = isSaved ? "◆" : "◇";
      bookmark.addEventListener("click", () => {
        if (saved.has(url)) { saved.delete(url); showToast("Kayıtlı haberlerden çıkarıldı."); }
        else { saved.add(url); showToast("Haber kaydedildi."); }
        saveBookmarks(); renderNews();
      });
      top.append(meta, bookmark);
      const title = document.createElement("h3"); title.textContent = item.title || "Roblox duyurusu";
      const summary = document.createElement("p"); summary.textContent = item.summary || "Ayrıntılar için Roblox Developer Forum kaynağını aç.";
      const bottom = document.createElement("div"); bottom.className = "news-card-bottom";
      const link = document.createElement("a"); link.href = url; link.target = "_blank"; link.rel = "noopener"; link.innerHTML = "Duyuruyu oku <span>↗</span>";
      const host = document.createElement("span"); host.className = "source-host"; host.textContent = "devforum.roblox.com";
      bottom.append(link, host); card.append(top, title, summary, bottom); newsRoot.append(card);
    });
    newsStatus.textContent = `${visible.length} duyuru gösteriliyor`;
  };
  $$("[data-news-filter]").forEach(button => button.addEventListener("click", () => {
    activeNewsFilter = button.dataset.newsFilter;
    $$("[data-news-filter]").forEach(item => item.classList.toggle("active", item === button)); renderNews();
  }));
  search.addEventListener("input", renderNews);
  fetch("./news.json", { cache: "no-store" }).then(response => { if (!response.ok) throw new Error("news unavailable"); return response.json(); })
    .then(data => { stories = Array.isArray(data) ? data : []; renderNews(); })
    .catch(() => { newsRoot.innerHTML = "<div class=\"empty-state\">Haber akışı şu an yüklenemedi. Kaynak bağlantısını deneyebilirsin.</div>"; newsStatus.textContent = "Canlı haber akışına erişilemedi"; });

  const eventRoot = $("#event-list");
  const renderEvents = items => {
    $$(".auto-event-card", eventRoot).forEach(card => card.remove());
    items.filter(item => activeEventFilter === "all" || (item.kind || "roblox") === activeEventFilter).forEach(item => {
      const url = safeUrl(item.url, ["events.rbx.com"]); if (!url) return;
      const date = new Date(`${item.date}T12:00:00Z`); if (Number.isNaN(date.getTime())) return;
      const card = document.createElement("article"); card.className = "event-card auto-event-card"; card.dataset.type = item.kind || "roblox";
      const dateBox = document.createElement("div"); dateBox.className = "event-date";
      const day = document.createElement("strong"); day.textContent = new Intl.DateTimeFormat("tr-TR", { day: "2-digit", timeZone: "UTC" }).format(date);
      const month = document.createElement("span"); month.textContent = new Intl.DateTimeFormat("tr-TR", { month: "short", timeZone: "UTC" }).format(date).replace(".", "").toLocaleUpperCase("tr-TR"); dateBox.append(day, month);
      const info = document.createElement("div"); info.className = "event-info";
      const kind = document.createElement("span"); kind.className = "event-kind"; kind.textContent = "ROBLOX CREATOR ETKİNLİĞİ";
      const title = document.createElement("h3"); title.textContent = item.title || "Creator etkinliği";
      const description = document.createElement("p"); description.textContent = `${formatDate(item.date)}${item.time ? ` · ${item.time} GMT` : ""}${item.summary ? ` · ${item.summary}` : ""}`; info.append(kind, title, description);
      const link = document.createElement("a"); link.className = "event-link"; link.href = url; link.target = "_blank"; link.rel = "noopener"; link.innerHTML = "Etkinlik sayfası <span>↗</span>";
      card.append(dateBox, info, link); eventRoot.append(card);
    });
  };
  const setEventFilter = button => {
    activeEventFilter = button.dataset.eventFilter;
    $$("[data-event-filter]").forEach(item => item.classList.toggle("active", item === button));
    $$(".event-card", eventRoot).forEach(card => { card.hidden = activeEventFilter !== "all" && card.dataset.type !== activeEventFilter; });
  };
  $$("[data-event-filter]").forEach(button => button.addEventListener("click", () => setEventFilter(button)));
  fetch("./events.json", { cache: "no-store" }).then(response => { if (!response.ok) throw new Error("events unavailable"); return response.json(); })
    .then(data => { $("#events-loading")?.remove(); renderEvents(Array.isArray(data) ? data : []); setEventFilter($(`[data-event-filter="${activeEventFilter}"]`)); })
    .catch(() => { $("#events-loading")?.remove(); const empty = document.createElement("p"); empty.className = "empty-state"; empty.textContent = "Etkinlik akışı yüklenemedi. Roblox Creator Events sayfasından kontrol et."; eventRoot.append(empty); });

  const menuToggle = $("#menu-toggle"), nav = $("#main-nav");
  menuToggle.addEventListener("click", () => { const open = menuToggle.getAttribute("aria-expanded") !== "true"; menuToggle.setAttribute("aria-expanded", String(open)); menuToggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç"); nav.classList.toggle("open", open); });
  nav.addEventListener("click", event => { if (event.target.closest("a")) { nav.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false"); } });

  const themeToggle = $("#theme-toggle");
  try { if (localStorage.getItem("blok-haber:theme") === "dark") document.body.classList.add("dark"); } catch {}
  const syncTheme = () => themeToggle.setAttribute("aria-label", document.body.classList.contains("dark") ? "Açık temayı aç" : "Koyu temayı aç");
  syncTheme();
  themeToggle.addEventListener("click", () => { document.body.classList.toggle("dark"); try { localStorage.setItem("blok-haber:theme", document.body.classList.contains("dark") ? "dark" : "light"); } catch {} syncTheme(); });

  const berlinToday = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
  $$(".event-card[data-date]").forEach(card => { if (card.dataset.date < berlinToday) card.remove(); });
})();
