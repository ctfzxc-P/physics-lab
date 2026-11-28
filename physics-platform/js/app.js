/* Physics Lab — loads catalog.json and drives the hub and viewer pages. */

const STORAGE_KEY = "physics-lab-lang";
const DEFAULT_TOPIC = "heat-and-gases";

const I18N = {
  en: {
    tagline: "HKDSE interactive simulations",
    searchLabel: "Search simulations",
    searchPlaceholder: "Search by name…",
    resultsOne: "1 simulation",
    resultsMany: "{n} simulations",
    resultsFiltered: "{n} of {total} shown",
    openLab: "Open lab →",
    emptyTitle: "No simulations in this topic yet.",
    emptyHint: "New labs will appear here once they are added to the catalogue.",
    emptySearchTitle: "No matching simulations.",
    emptySearchHint: "Try a different name, or clear the search to see every lab in this topic.",
    errorTitle: "The catalogue could not be loaded.",
    errorHint: "Please open this site through a local web server or a host such as GitHub Pages. In this folder, run:",
    errorHint2: "Then visit http://localhost:8000 in your browser.",
    footer: "Organised by HKDSE book topic. Teachers: add a lab by dropping an HTML file into the matching folder and adding one entry to catalog.json.",
    back: "All labs",
    missingTitle: "This simulation could not be found.",
    missingHint: "Return to the lab list and choose another experiment.",
    catalogErrorTitle: "The catalogue could not be loaded.",
    catalogErrorHint: "Open this site through a local web server (python3 -m http.server 8000) or GitHub Pages, then try again.",
    pageTitle: "Physics Lab · 物理實驗室"
  },
  zh: {
    tagline: "文憑試互動模擬實驗",
    searchLabel: "搜尋模擬實驗",
    searchPlaceholder: "以名稱搜尋……",
    resultsOne: "1 個模擬實驗",
    resultsMany: "{n} 個模擬實驗",
    resultsFiltered: "顯示 {n} / {total} 個",
    openLab: "開始實驗 →",
    emptyTitle: "此課題尚未有模擬實驗。",
    emptyHint: "新增實驗後，卡片便會出現在這裡。",
    emptySearchTitle: "沒有符合的模擬實驗。",
    emptySearchHint: "試用其他關鍵字，或清除搜尋以顯示此課題的全部實驗。",
    errorTitle: "未能載入實驗目錄。",
    errorHint: "請以本機網頁伺服器或 GitHub Pages 等靜態網站開啟本平台。在此資料夾執行：",
    errorHint2: "然後在瀏覽器開啟 http://localhost:8000。",
    footer: "按香港中學文憑試課題分類。教師只需將 HTML 檔放入對應資料夾，並在 catalog.json 加入一筆資料，即可新增實驗。",
    back: "返回目錄",
    missingTitle: "找不到這個模擬實驗。",
    missingHint: "請返回目錄，選擇其他實驗。",
    catalogErrorTitle: "未能載入實驗目錄。",
    catalogErrorHint: "請以本機網頁伺服器（python3 -m http.server 8000）或 GitHub Pages 開啟本平台後再試。",
    pageTitle: "物理實驗室 · Physics Lab"
  }
};

const state = {
  catalog: null,
  lang: "en",
  topic: DEFAULT_TOPIC,
  query: ""
};

function getParams() {
  return new URLSearchParams(window.location.search);
}

function readLang() {
  const fromUrl = getParams().get("lang");
  if (fromUrl === "en" || fromUrl === "zh") return fromUrl;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "zh") return saved;
  } catch (_) {
    /* private mode */
  }
  return "en";
}

function saveLang(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch (_) {
    /* private mode */
  }
}

function setLang(lang) {
  state.lang = lang === "zh" ? "zh" : "en";
  saveLang(state.lang);
  document.documentElement.lang = state.lang === "zh" ? "zh-Hant" : "en";
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.setLang === state.lang));
  });
  applyStaticStrings();
}

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
}

function applyStaticStrings() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder));
  });
  if (document.body.dataset.page === "hub") {
    document.title = t("pageTitle");
  }
}

function topicLabel(topic) {
  return state.lang === "zh" ? topic.zh : topic.en;
}

function simTitle(sim) {
  return state.lang === "zh" ? sim.titleZh : sim.titleEn;
}

function simDescription(sim) {
  return state.lang === "zh" ? sim.descriptionZh : sim.descriptionEn;
}

function countFor(topicId) {
  return (state.catalog.simulations || []).filter((s) => s.topic === topicId).length;
}

function hubUrl(extra) {
  const params = new URLSearchParams();
  const topic = extra && extra.topic != null ? extra.topic : state.topic;
  const lang = extra && extra.lang != null ? extra.lang : state.lang;
  if (topic) params.set("topic", topic);
  if (lang) params.set("lang", lang);
  const q = params.toString();
  return q ? `index.html?${q}` : "index.html";
}

function viewerUrl(simId) {
  const params = new URLSearchParams();
  params.set("id", simId);
  if (state.topic) params.set("topic", state.topic);
  if (state.lang) params.set("lang", state.lang);
  return `sim.html?${params.toString()}`;
}

async function loadCatalog() {
  const res = await fetch("catalog.json", { cache: "no-store" });
  if (!res.ok) throw new Error("catalog " + res.status);
  return res.json();
}

function showError(isCatalog) {
  const error = document.getElementById("error-state");
  const grid = document.getElementById("card-grid");
  const empty = document.getElementById("empty-state");
  const meta = document.getElementById("results-meta");
  const frame = document.getElementById("sim-frame");
  if (grid) grid.innerHTML = "";
  if (empty) empty.hidden = true;
  if (meta) meta.textContent = "";
  if (frame) frame.hidden = true;
  if (error) {
    error.hidden = false;
    if (isCatalog && document.body.dataset.page === "viewer") {
      const title = document.getElementById("viewer-error-title");
      const hint = document.getElementById("viewer-error-hint");
      if (title) title.textContent = t("catalogErrorTitle");
      if (hint) hint.textContent = t("catalogErrorHint");
    }
  }
}

/* ---------- Hub ---------- */

function renderTabs() {
  const nav = document.getElementById("topic-tabs");
  if (!nav) return;
  nav.innerHTML = "";
  (state.catalog.topics || []).forEach((topic) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "topic-tab";
    btn.dataset.topic = topic.id;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(topic.id === state.topic));
    btn.id = "tab-" + topic.id;
    const label = document.createElement("span");
    label.textContent = topicLabel(topic);
    const count = document.createElement("span");
    count.className = "topic-count";
    count.textContent = String(countFor(topic.id));
    count.setAttribute("aria-label", count.textContent);
    btn.append(label, count);
    btn.addEventListener("click", () => {
      state.topic = topic.id;
      history.replaceState(null, "", hubUrl());
      renderTabs();
      renderCards();
    });
    nav.appendChild(btn);
  });
}

function filteredSims() {
  const q = state.query.trim().toLowerCase();
  return (state.catalog.simulations || []).filter((sim) => {
    if (sim.topic !== state.topic) return false;
    if (!q) return true;
    const hay = [sim.titleEn, sim.titleZh, sim.descriptionEn, sim.descriptionZh]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
}

function renderCards() {
  const grid = document.getElementById("card-grid");
  const empty = document.getElementById("empty-state");
  const meta = document.getElementById("results-meta");
  if (!grid || !empty) return;

  const allInTopic = (state.catalog.simulations || []).filter((s) => s.topic === state.topic);
  const sims = filteredSims();
  const topic = (state.catalog.topics || []).find((tpc) => tpc.id === state.topic);

  if (meta) {
    if (state.query.trim() && allInTopic.length) {
      meta.textContent = t("resultsFiltered")
        .replace("{n}", String(sims.length))
        .replace("{total}", String(allInTopic.length));
    } else if (allInTopic.length === 1) {
      meta.textContent = topic ? `${topicLabel(topic)} · ${t("resultsOne")}` : t("resultsOne");
    } else {
      const line = t("resultsMany").replace("{n}", String(allInTopic.length));
      meta.textContent = topic ? `${topicLabel(topic)} · ${line}` : line;
    }
  }

  grid.innerHTML = "";
  if (!sims.length) {
    empty.hidden = false;
    const title = empty.querySelector(".empty-title");
    const hint = empty.querySelector(".empty-hint");
    const searching = Boolean(state.query.trim()) && allInTopic.length > 0;
    if (title) title.textContent = t(searching ? "emptySearchTitle" : "emptyTitle");
    if (hint) hint.textContent = t(searching ? "emptySearchHint" : "emptyHint");
    return;
  }

  empty.hidden = true;
  sims.forEach((sim) => {
    const a = document.createElement("a");
    a.className = "sim-card";
    a.href = viewerUrl(sim.id);
    const kicker = document.createElement("p");
    kicker.className = "sim-card-kicker";
    kicker.textContent = topic ? topicLabel(topic) : "";
    const h2 = document.createElement("h2");
    h2.textContent = simTitle(sim);
    const p = document.createElement("p");
    p.textContent = simDescription(sim);
    const cta = document.createElement("span");
    cta.className = "sim-card-cta";
    cta.textContent = t("openLab");
    a.append(kicker, h2, p, cta);
    grid.appendChild(a);
  });
}

function initHub() {
  const params = getParams();
  const topicFromUrl = params.get("topic");
  const known = (state.catalog.topics || []).some((tpc) => tpc.id === topicFromUrl);
  state.topic = known ? topicFromUrl : DEFAULT_TOPIC;
  if (!params.get("topic") || !params.get("lang")) {
    history.replaceState(null, "", hubUrl());
  }

  const brand = document.getElementById("brand-link");
  if (brand) {
    brand.addEventListener("click", (e) => {
      e.preventDefault();
      state.topic = DEFAULT_TOPIC;
      state.query = "";
      const search = document.getElementById("search");
      if (search) search.value = "";
      history.replaceState(null, "", hubUrl());
      renderTabs();
      renderCards();
    });
  }

  const search = document.getElementById("search");
  if (search) {
    search.addEventListener("input", () => {
      state.query = search.value;
      renderCards();
    });
  }

  renderTabs();
  renderCards();
}

/* ---------- Viewer ---------- */

function initViewer() {
  const params = getParams();
  const id = params.get("id");
  const topicFromUrl = params.get("topic");
  if (topicFromUrl) state.topic = topicFromUrl;

  const back = document.getElementById("back-link");
  if (back) back.href = hubUrl();

  const sim = (state.catalog.simulations || []).find((s) => s.id === id);
  const titleEl = document.getElementById("viewer-title");
  const frame = document.getElementById("sim-frame");
  const error = document.getElementById("error-state");

  if (!sim) {
    if (titleEl) titleEl.textContent = t("missingTitle");
    document.title = t("pageTitle");
    if (frame) frame.hidden = true;
    if (error) error.hidden = false;
    return;
  }

  const title = simTitle(sim);
  if (titleEl) {
    titleEl.textContent = title;
    titleEl.lang = state.lang === "zh" ? "zh-Hant" : "en";
  }
  document.title = `${title} · Physics Lab`;
  if (error) error.hidden = true;
  if (frame) {
    frame.hidden = false;
    frame.title = title;
    frame.src = sim.file;
  }
}

function refreshViewerLanguage() {
  const back = document.getElementById("back-link");
  if (back) back.href = hubUrl();
  const params = getParams();
  const sim = (state.catalog.simulations || []).find((s) => s.id === params.get("id"));
  if (!sim) {
    const titleEl = document.getElementById("viewer-title");
    if (titleEl) titleEl.textContent = t("missingTitle");
    document.title = t("pageTitle");
    return;
  }
  const title = simTitle(sim);
  const titleEl = document.getElementById("viewer-title");
  if (titleEl) {
    titleEl.textContent = title;
    titleEl.lang = state.lang === "zh" ? "zh-Hant" : "en";
  }
  document.title = `${title} · Physics Lab`;
  const frame = document.getElementById("sim-frame");
  if (frame) frame.title = title;
}

function bindLangButtons() {
  document.querySelectorAll("[data-set-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setLang(btn.dataset.setLang);
      const page = document.body.dataset.page;
      if (page === "hub") {
        history.replaceState(null, "", hubUrl());
        renderTabs();
        renderCards();
      } else if (page === "viewer") {
        const params = getParams();
        params.set("lang", state.lang);
        history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
        refreshViewerLanguage();
      }
    });
  });
}

async function boot() {
  setLang(readLang());
  bindLangButtons();
  const page = document.body.dataset.page;
  try {
    state.catalog = await loadCatalog();
  } catch (err) {
    console.error(err);
    showError(true);
    return;
  }
  if (page === "hub") initHub();
  else if (page === "viewer") initViewer();
}

boot();
