import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAktdObkJRuVb45uUGDASshINLoEA1KpYE",
  authDomain: "stareign-apps.firebaseapp.com",
  projectId: "stareign-apps",
  storageBucket: "stareign-apps.firebasestorage.app",
  messagingSenderId: "797221528111",
  appId: "1:797221528111:web:9da3b882a7f0e114b09cda"
};

const DEMO_STORAGE_KEY = "st_lexicon_demo_state_v1";
const THEME_STORAGE_KEY = "st_lexicon_theme_v1";
const DATA = window.ST_LEXICON_DATA || { languages: [] };

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
} catch (err) {
  console.warn("Firebase init fallback:", err);
}

const DEFAULT_STATE = function () {
  return {
    activeLang: "en",
    displayName: "Learner",
    xp: 0,
    streak: 0,
    bestStreak: 0,
    lastStudyDate: "",
    completedUnits: {},
    srs: {},
    customDeck: [],
    bestTryout: {}
  };
};

let state = DEFAULT_STATE();
let currentUser = null;
let isDemoMode = false;
let authMode = "login";
let toastTimer = null;
let tryoutTimer = null;
let saveDebounce = null;
let activeUnitId = null;
let activeLevelFilter = "ALL";
let activePracticeMode = "srs";

function $(id) {
  return document.getElementById(id);
}

function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeImageUrl(url) {
  if (!url || typeof url !== "string") return "";
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
  } catch (e) {
    return "";
  }
  return "";
}

function showToast(msg) {
  const el = $("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    el.classList.remove("show");
  }, 2600);
}

function todayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}

function applyTheme(theme) {
  const next = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch (e) {
    // ignore storage errors
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", next === "light" ? "#F4F6FA" : "#0C0E12");
  }
  const btn = $("themeBtn");
  if (btn) {
    btn.setAttribute("aria-label", next === "light" ? "Ganti ke tema gelap" : "Ganti ke tema terang");
    btn.textContent = next === "light" ? "☀" : "☾";
  }
}

function initTheme() {
  let saved = "dark";
  try {
    saved = localStorage.getItem(THEME_STORAGE_KEY) || "dark";
  } catch (e) {
    saved = "dark";
  }
  applyTheme(saved);
  const btn = $("themeBtn");
  if (btn) {
    btn.addEventListener("click", function () {
      const cur = document.documentElement.getAttribute("data-theme") || "dark";
      applyTheme(cur === "dark" ? "light" : "dark");
    });
  }
}

function initSidebar() {
  const sidebar = $("sidebar");
  const backdrop = $("backdrop");
  const openBtn = $("menuToggleBtn");
  const closeBtn = $("menuCloseBtn");

  function openMenu() {
    if (sidebar) sidebar.classList.add("open");
    if (backdrop) backdrop.classList.remove("hidden");
  }
  function closeMenu() {
    if (sidebar) sidebar.classList.remove("open");
    if (backdrop) backdrop.classList.add("hidden");
  }

  if (openBtn) openBtn.addEventListener("click", openMenu);
  if (closeBtn) closeBtn.addEventListener("click", closeMenu);
  if (backdrop) backdrop.addEventListener("click", closeMenu);
}

function getLangObj(langId) {
  const list = DATA.languages || [];
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === langId) return list[i];
  }
  return list[0] || null;
}

function getActiveLang() {
  return getLangObj(state.activeLang);
}

function speakText(text, speechLang, rate) {
  if (!("speechSynthesis" in window)) {
    showToast("Browser kamu belum mendukung audio Speech API.");
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = speechLang || "en-US";
    utter.rate = rate || 1.0;
    window.speechSynthesis.speak(utter);
  } catch (err) {
    showToast("Audio gagal diputar di perangkat ini.");
  }
}

function bumpStreakAndXp(xpAmount) {
  state.xp = (Number(state.xp) || 0) + (Number(xpAmount) || 0);
  const today = todayKey();
  if (state.lastStudyDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yKey = yesterday.getFullYear() + "-" + String(yesterday.getMonth() + 1).padStart(2, "0") + "-" + String(yesterday.getDate()).padStart(2, "0");
    if (state.lastStudyDate === yKey) {
      state.streak = (Number(state.streak) || 0) + 1;
    } else {
      state.streak = 1;
    }
    state.lastStudyDate = today;
    if (state.streak > (Number(state.bestStreak) || 0)) {
      state.bestStreak = state.streak;
    }
  }
  scheduleSave();
  updateGlobalHud();
}

function loadDemoState() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Object.assign(DEFAULT_STATE(), parsed);
    }
  } catch (e) {
    // ignore
  }
  return DEFAULT_STATE();
}

function saveDemoState() {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // ignore
  }
}

function updateSyncPill(label, tone) {
  const pill = $("syncStatusPill");
  if (!pill) return;
  pill.textContent = label;
  pill.className = "tag " + (tone || "neutral");
}

function scheduleSave() {
  if (isDemoMode) {
    saveDemoState();
    updateSyncPill("Mode Demo (Lokal)", "warn");
    return;
  }
  if (!currentUser || !db) return;
  updateSyncPill("Menyimpan...", "info");
  if (saveDebounce) clearTimeout(saveDebounce);
  saveDebounce = setTimeout(async function () {
    try {
      const ref = doc(db, "users", currentUser.uid, "data", "stlexicon");
      await setDoc(ref, state, { merge: true });
      updateSyncPill("Tersinkron Firebase", "ok");
    } catch (err) {
      console.warn("Save error:", err);
      updateSyncPill("Gagal Sinkron", "danger");
    }
  }, 450);
}

async function loadCloudState(user) {
  if (!db || !user) return DEFAULT_STATE();
  try {
    const ref = doc(db, "users", user.uid, "data", "stlexicon");
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const merged = Object.assign(DEFAULT_STATE(), snap.data());
      if (!merged.displayName && user.displayName) {
        merged.displayName = user.displayName;
      }
      updateSyncPill("Tersinkron Firebase", "ok");
      return merged;
    }
  } catch (err) {
    console.warn("Load error:", err);
    updateSyncPill("Mode Offline", "warn");
  }
  const fresh = DEFAULT_STATE();
  fresh.displayName = user.displayName || (user.email ? user.email.split("@")[0] : "Learner");
  return fresh;
}

function getAllVocabCards(langId) {
  const lang = getLangObj(langId);
  const cards = [];
  if (!lang) return cards;
  (lang.units || []).forEach(function (unit) {
    (unit.vocab || []).forEach(function (v, idx) {
      cards.push({
        key: unit.id + "::" + idx,
        langId: lang.id,
        speechLang: lang.speechLang,
        unitTitle: unit.title,
        word: v.word,
        phonetic: v.phonetic || "",
        meaning: v.meaning,
        example: v.example || ""
      });
    });
  });
  (state.customDeck || []).forEach(function (c, idx) {
    cards.push({
      key: "custom::" + idx,
      langId: lang.id,
      speechLang: lang.speechLang,
      unitTitle: "Custom Deck",
      word: c.word,
      phonetic: "",
      meaning: c.meaning,
      example: c.example || ""
    });
  });
  return cards;
}

function getDueCards(langId) {
  const now = Date.now();
  return getAllVocabCards(langId).filter(function (c) {
    const rec = state.srs && state.srs[c.key];
    if (!rec || !rec.dueAt) return true;
    return rec.dueAt <= now;
  });
}

function rateSrsCard(key, quality) {
  const now = Date.now();
  const prev = (state.srs && state.srs[key]) || { interval: 0, reps: 0, ease: 2.5 };
  let interval = prev.interval;
  let reps = prev.reps;
  let ease = prev.ease;

  if (quality < 3) {
    reps = 0;
    interval = 1;
  } else {
    if (reps === 0) interval = 1;
    else if (reps === 1) interval = 3;
    else interval = Math.max(1, Math.round(interval * ease));
    reps += 1;
  }
  ease = Math.max(1.3, Number((ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2)));
  if (!state.srs) state.srs = {};
  state.srs[key] = {
    interval: interval,
    reps: reps,
    ease: ease,
    dueAt: now + interval * 24 * 60 * 60 * 1000
  };
  bumpStreakAndXp(quality >= 3 ? 6 : 2);
}

function getInitials(name) {
  const parts = String(name || "ST").trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(parts[0] || "ST").slice(0, 2).toUpperCase();
}

function updateGlobalHud() {
  const xpBadge = $("topXpBadge");
  if (xpBadge) xpBadge.textContent = (state.xp || 0) + " XP";

  const sideXp = $("sideXpCard");
  if (sideXp) {
    sideXp.innerHTML =
      "<strong>" + (state.xp || 0) + " XP</strong>" +
      "<span>Streak: " + (state.streak || 0) + " hari</span>";
  }

  const demoBanner = $("demoBanner");
  if (demoBanner) {
    demoBanner.classList.toggle("hidden", !isDemoMode);
  }

  const sideAuthBtn = $("sideAuthBtn");
  if (sideAuthBtn) {
    sideAuthBtn.textContent = isDemoMode ? "Keluar Mode Demo" : (currentUser ? "Keluar" : "Masuk");
  }

  const topAvatar = $("topAvatarBtn");
  const photo = currentUser ? safeImageUrl(currentUser.photoURL) : "";
  const labelName = state.displayName || (currentUser && currentUser.displayName) || "Learner";
  if (topAvatar) {
    if (photo) {
      topAvatar.innerHTML = '<img src="' + escapeHtml(photo) + '" alt="Avatar">';
      const img = topAvatar.querySelector("img");
      if (img) {
        img.addEventListener("error", function () {
          topAvatar.textContent = getInitials(labelName);
        }, { once: true });
      }
    } else {
      topAvatar.textContent = getInitials(labelName);
    }
  }
}

function showAuthError(msg) {
  const el = $("authError");
  if (!el) return;
  if (!msg) {
    el.classList.add("hidden");
    el.textContent = "";
    return;
  }
  el.textContent = msg;
  el.classList.remove("hidden");
}

function setAuthTab(mode) {
  authMode = mode === "register" ? "register" : "login";
  const tabLogin = $("tabLogin");
  const tabReg = $("tabRegister");
  const nameWrap = $("authNameWrap");
  const submitBtn = $("authSubmitBtn");

  if (tabLogin) {
    tabLogin.classList.toggle("active", authMode === "login");
    tabLogin.setAttribute("aria-selected", authMode === "login" ? "true" : "false");
  }
  if (tabReg) {
    tabReg.classList.toggle("active", authMode === "register");
    tabReg.setAttribute("aria-selected", authMode === "register" ? "true" : "false");
  }
  if (nameWrap) nameWrap.classList.toggle("hidden", authMode !== "register");
  if (submitBtn) submitBtn.textContent = authMode === "register" ? "Daftar dengan Email" : "Masuk dengan Email";
  showAuthError("");
}

function initAuthUi() {
  const gate = $("authGate");
  const tabLogin = $("tabLogin");
  const tabReg = $("tabRegister");
  const form = $("authEmailForm");
  const googleBtn = $("authGoogleBtn");
  const demoBtn = $("authDemoBtn");
  const exitDemoBtn = $("exitDemoBtn");
  const sideAuthBtn = $("sideAuthBtn");

  if (tabLogin) tabLogin.addEventListener("click", function () { setAuthTab("login"); });
  if (tabReg) tabReg.addEventListener("click", function () { setAuthTab("register"); });

  if (demoBtn) {
    demoBtn.addEventListener("click", function () {
      isDemoMode = true;
      state = loadDemoState();
      if (gate) gate.classList.add("hidden");
      updateGlobalHud();
      updateSyncPill("Mode Demo (Lokal)", "warn");
      renderCurrentPage();
      showToast("Mode Demo aktif. Data disimpan di perangkat ini.");
    });
  }

  if (exitDemoBtn) {
    exitDemoBtn.addEventListener("click", function () {
      isDemoMode = false;
      if (gate) gate.classList.remove("hidden");
      updateGlobalHud();
    });
  }

  if (sideAuthBtn) {
    sideAuthBtn.addEventListener("click", async function () {
      if (isDemoMode) {
        isDemoMode = false;
        if (gate) gate.classList.remove("hidden");
        updateGlobalHud();
        return;
      }
      if (auth && currentUser) {
        await signOut(auth);
        showToast("Kamu sudah keluar.");
      } else if (gate) {
        gate.classList.remove("hidden");
      }
    });
  }

  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (!auth) {
        showAuthError("Firebase belum siap. Coba Mode Demo dulu.");
        return;
      }
      const email = ($("authEmail") && $("authEmail").value.trim()) || "";
      const pass = ($("authPass") && $("authPass").value) || "";
      const nick = ($("authName") && $("authName").value.trim()) || "";
      showAuthError("");
      try {
        if (authMode === "register") {
          const cred = await createUserWithEmailAndPassword(auth, email, pass);
          if (nick) {
            await updateProfile(cred.user, { displayName: nick });
          }
          showToast("Akun berhasil dibuat.");
        } else {
          await signInWithEmailAndPassword(auth, email, pass);
          showToast("Berhasil masuk.");
        }
      } catch (err) {
        showAuthError(err && err.message ? err.message : "Gagal autentikasi.");
      }
    });
  }

  if (googleBtn) {
    googleBtn.addEventListener("click", async function () {
      if (!auth || !googleProvider) {
        showAuthError("Login Google belum tersedia. Coba Mode Demo.");
        return;
      }
      showAuthError("");
      try {
        await signInWithPopup(auth, googleProvider);
        showToast("Berhasil masuk dengan Google.");
      } catch (err) {
        showAuthError(err && err.message ? err.message : "Login Google dibatalkan atau gagal.");
      }
    });
  }

  if (auth) {
    onAuthStateChanged(auth, async function (user) {
      currentUser = user;
      if (user) {
        isDemoMode = false;
        if (gate) gate.classList.add("hidden");
        state = await loadCloudState(user);
        updateGlobalHud();
        renderCurrentPage();
      } else if (!isDemoMode) {
        if (gate) gate.classList.remove("hidden");
        updateGlobalHud();
        renderCurrentPage();
      }
    });
  } else {
    isDemoMode = true;
    state = loadDemoState();
    if (gate) gate.classList.add("hidden");
    updateGlobalHud();
    renderCurrentPage();
  }
}

function renderLangPills(containerId, onSelect) {
  const el = $(containerId);
  if (!el) return;
  el.innerHTML = "";
  (DATA.languages || []).forEach(function (lang) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (lang.id === state.activeLang ? " active" : "");
    btn.textContent = lang.code + " · " + lang.name;
    btn.addEventListener("click", function () {
      state.activeLang = lang.id;
      activeUnitId = null;
      activeLevelFilter = "ALL";
      scheduleSave();
      onSelect(lang);
    });
    el.appendChild(btn);
  });
}

/* ================= HOME PAGE ================= */
function renderHomePage() {
  const lang = getActiveLang();
  if (!lang) return;

  const dueCards = getDueCards(lang.id);
  const completedCount = (lang.units || []).filter(function (u) {
    return !!(state.completedUnits && state.completedUnits[u.id]);
  }).length;
  const totalUnits = (lang.units || []).length;
  const pct = totalUnits > 0 ? Math.round((completedCount / totalUnits) * 100) : 0;

  const greeting = $("heroGreeting");
  if (greeting) {
    greeting.textContent = "Halo, " + (state.displayName || "Learner");
  }
  const heroSub = $("heroSub");
  if (heroSub) {
    heroSub.textContent = "Fokus aktif: " + lang.name + " (" + lang.trackLabel + "). Bebas paywall, sinkron ke Firebase.";
  }
  const heroDue = $("heroDueCount");
  if (heroDue) heroDue.textContent = dueCards.length + " kartu jatuh tempo";

  const activeLangTag = $("activeLangTag");
  if (activeLangTag) activeLangTag.textContent = lang.name;

  const langGrid = $("langGrid");
  if (langGrid) {
    langGrid.innerHTML = "";
    (DATA.languages || []).forEach(function (item) {
      const done = (item.units || []).filter(function (u) {
        return !!(state.completedUnits && state.completedUnits[u.id]);
      }).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lang-card" + (item.id === lang.id ? " active" : "");
      btn.innerHTML =
        '<div class="lang-card-head">' +
          '<span class="lang-code">' + escapeHtml(item.code) + '</span>' +
          '<span class="tag ' + (item.id === lang.id ? "info" : "neutral") + '">' + escapeHtml(item.trackLabel) + '</span>' +
        '</div>' +
        '<div class="lang-name">' + escapeHtml(item.name) + '</div>' +
        '<div class="lang-meta">' + escapeHtml(item.native) + " · " + done + "/" + (item.units || []).length + ' unit</div>';
      btn.addEventListener("click", function () {
        state.activeLang = item.id;
        scheduleSave();
        renderHomePage();
        showToast("Bahasa aktif: " + item.name);
      });
      langGrid.appendChild(btn);
    });
  }

  const kpiUnits = $("kpiUnits");
  if (kpiUnits) kpiUnits.textContent = completedCount + "/" + totalUnits;
  const kpiUnitsBar = $("kpiUnitsBar");
  if (kpiUnitsBar) kpiUnitsBar.style.width = pct + "%";
  const kpiDue = $("kpiDue");
  if (kpiDue) kpiDue.textContent = String(dueCards.length);
  const kpiStreak = $("kpiStreak");
  if (kpiStreak) kpiStreak.textContent = (state.streak || 0) + " hr";
  const kpiBest = $("kpiBestStreak");
  if (kpiBest) kpiBest.textContent = "Terbaik: " + (state.bestStreak || 0) + " hr";
  const kpiTryout = $("kpiTryout");
  if (kpiTryout) {
    const score = state.bestTryout && state.bestTryout[lang.id];
    kpiTryout.textContent = score != null ? score + "%" : "-";
  }

  renderCustomDeckPreview();

  const pName = $("profileNameText");
  if (pName) pName.textContent = state.displayName || "Learner";
  const pEmail = $("profileEmailText");
  if (pEmail) pEmail.textContent = isDemoMode ? "Mode Demo (lokal)" : (currentUser ? currentUser.email : "-");
  const editInput = $("editNameInput");
  if (editInput) editInput.value = state.displayName || "";
  const avatarBig = $("profileAvatarBig");
  if (avatarBig) {
    const photo = currentUser ? safeImageUrl(currentUser.photoURL) : "";
    if (photo) {
      avatarBig.innerHTML = '<img src="' + escapeHtml(photo) + '" alt="Avatar profil">';
      const img = avatarBig.querySelector("img");
      if (img) {
        img.addEventListener("error", function () {
          avatarBig.textContent = getInitials(state.displayName || "Learner");
        }, { once: true });
      }
    } else {
      avatarBig.textContent = getInitials(state.displayName || "Learner");
    }
  }
}

function renderCustomDeckPreview() {
  const countTag = $("customCountTag");
  const listEl = $("customDeckPreview");
  const items = state.customDeck || [];
  if (countTag) countTag.textContent = items.length + " kartu";
  if (!listEl) return;
  if (items.length === 0) {
    listEl.innerHTML = '<li class="muted-sm">Belum ada kartu kustom. Format: kata | arti | contoh</li>';
    return;
  }
  listEl.innerHTML = "";
  items.slice(0, 8).forEach(function (item, idx) {
    const li = document.createElement("li");
    li.className = "custom-item";
    const info = document.createElement("div");
    info.innerHTML =
      "<strong>" + escapeHtml(item.word) + "</strong> — <span>" + escapeHtml(item.meaning) + "</span>" +
      (item.example ? '<div class="muted-sm">' + escapeHtml(item.example) + "</div>" : "");
    const del = document.createElement("button");
    del.type = "button";
    del.className = "btn btn-ghost btn-sm";
    del.textContent = "Hapus";
    del.addEventListener("click", function () {
      state.customDeck.splice(idx, 1);
      scheduleSave();
      renderCustomDeckPreview();
      showToast("Kartu kustom dihapus.");
    });
    li.appendChild(info);
    li.appendChild(del);
    listEl.appendChild(li);
  });
}

function bindHomeActions() {
  const deckForm = $("customDeckForm");
  if (deckForm) {
    deckForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const input = $("customDeckInput");
      if (!input) return;
      const lines = input.value.split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
      let added = 0;
      if (!state.customDeck) state.customDeck = [];
      lines.forEach(function (line) {
        const parts = line.split("|").map(function (p) { return p.trim(); });
        if (parts.length >= 2 && parts[0] && parts[1]) {
          state.customDeck.push({
            word: parts[0],
            meaning: parts[1],
            example: parts[2] || ""
          });
          added += 1;
        }
      });
      if (added === 0) {
        showToast("Gunakan format: kata | arti | contoh");
        return;
      }
      input.value = "";
      scheduleSave();
      renderHomePage();
      showToast(added + " kartu kustom ditambahkan.");
    });
  }

  const clearBtn = $("clearCustomBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      state.customDeck = [];
      scheduleSave();
      renderHomePage();
      showToast("Semua kartu kustom dibersihkan.");
    });
  }

  const editForm = $("editNameForm");
  if (editForm) {
    editForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const input = $("editNameInput");
      if (!input) return;
      const val = input.value.trim();
      if (!val) return;
      state.displayName = val;
      scheduleSave();
      updateGlobalHud();
      renderHomePage();
      showToast("Nama panggilan diperbarui.");
    });
  }
}

/* ================= BELAJAR PAGE ================= */
function renderBelajarPage() {
  renderLangPills("langPills", function () {
    renderBelajarPage();
  });

  const lang = getActiveLang();
  if (!lang) return;
  const sub = $("belajarSub");
  if (sub) sub.textContent = lang.name + " · " + lang.trackLabel + " — " + lang.description;

  const listView = $("unitListView");
  const detailView = $("unitDetailView");

  if (activeUnitId) {
    const unit = (lang.units || []).find(function (u) { return u.id === activeUnitId; });
    if (unit) {
      if (listView) listView.classList.add("hidden");
      if (detailView) detailView.classList.remove("hidden");
      renderUnitDetail(lang, unit);
      return;
    }
    activeUnitId = null;
  }

  if (detailView) detailView.classList.add("hidden");
  if (listView) listView.classList.remove("hidden");

  const levelBar = $("levelFilterBar");
  if (levelBar) {
    levelBar.innerHTML = "";
    ["ALL"].concat(lang.levels || []).forEach(function (lvl) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (activeLevelFilter === lvl ? " active" : "");
      chip.textContent = lvl === "ALL" ? "Semua Level" : lvl;
      chip.addEventListener("click", function () {
        activeLevelFilter = lvl;
        renderBelajarPage();
      });
      levelBar.appendChild(chip);
    });
  }

  const unitList = $("unitList");
  if (!unitList) return;
  unitList.innerHTML = "";
  const filtered = (lang.units || []).filter(function (u) {
    return activeLevelFilter === "ALL" || u.level === activeLevelFilter;
  });
  filtered.forEach(function (u) {
    const isDone = !!(state.completedUnits && state.completedUnits[u.id]);
    const card = document.createElement("div");
    card.className = "unit-card" + (isDone ? " done" : "");
    card.innerHTML =
      '<div class="row-between">' +
        '<span class="tag info">' + escapeHtml(u.level) + '</span>' +
        '<span class="tag ' + (isDone ? "ok" : "neutral") + '">' + (isDone ? "Selesai" : "Belum") + '</span>' +
      '</div>' +
      "<h3>" + escapeHtml(u.title) + "</h3>" +
      "<p>" + escapeHtml(u.summary) + "</p>" +
      '<div class="muted-sm">' + (u.vocab || []).length + " kosakata · " + (u.grammar || []).length + " pola grammar</div>";
    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "btn btn-secondary btn-sm mt-2";
    openBtn.textContent = isDone ? "Ulangi Unit" : "Buka Unit";
    openBtn.addEventListener("click", function () {
      activeUnitId = u.id;
      renderBelajarPage();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    card.appendChild(openBtn);
    unitList.appendChild(card);
  });
}

function renderUnitDetail(lang, unit) {
  const isDone = !!(state.completedUnits && state.completedUnits[unit.id]);
  if ($("unitLevelBadge")) $("unitLevelBadge").textContent = unit.level;
  if ($("unitStatusBadge")) {
    $("unitStatusBadge").textContent = isDone ? "Selesai" : "Sedang dipelajari";
    $("unitStatusBadge").className = "tag " + (isDone ? "ok" : "neutral");
  }
  if ($("unitTitle")) $("unitTitle").textContent = unit.title;
  if ($("unitSummary")) $("unitSummary").textContent = unit.summary;

  const gList = $("unitGrammarList");
  if (gList) {
    gList.innerHTML = "";
    (unit.grammar || []).forEach(function (g) {
      const box = document.createElement("div");
      box.className = "grammar-item";
      box.innerHTML =
        "<h4>" + escapeHtml(g.title) + "</h4>" +
        "<p>" + escapeHtml(g.rule) + "</p>" +
        '<div class="grammar-example">' + escapeHtml(g.example) + "</div>";
      gList.appendChild(box);
    });
  }

  const vList = $("unitVocabList");
  if (vList) {
    vList.innerHTML = "";
    (unit.vocab || []).forEach(function (v) {
      const card = document.createElement("div");
      card.className = "vocab-card";
      card.innerHTML =
        '<div class="row-between">' +
          '<span class="vocab-word">' + escapeHtml(v.word) + "</span>" +
          '<span class="vocab-phonetic">' + escapeHtml(v.phonetic || "") + "</span>" +
        "</div>" +
        '<div class="vocab-meaning">' + escapeHtml(v.meaning) + "</div>" +
        (v.example ? '<div class="vocab-ex">' + escapeHtml(v.example) + "</div>" : "");

      const audioRow = document.createElement("div");
      audioRow.className = "row-gap mt-2";
      const play1 = document.createElement("button");
      play1.type = "button";
      play1.className = "btn btn-ghost btn-sm";
      play1.textContent = "Dengar 1×";
      play1.addEventListener("click", function () {
        speakText(v.word, lang.speechLang, 1.0);
      });
      const playSlow = document.createElement("button");
      playSlow.type = "button";
      playSlow.className = "btn btn-ghost btn-sm";
      playSlow.textContent = "Pelan 0.75×";
      playSlow.addEventListener("click", function () {
        speakText(v.word, lang.speechLang, 0.75);
      });
      audioRow.appendChild(play1);
      audioRow.appendChild(playSlow);
      card.appendChild(audioRow);
      vList.appendChild(card);
    });
  }

  const completeBtn = $("completeUnitBtn");
  if (completeBtn) {
    completeBtn.textContent = isDone ? "Sudah Selesai" : "Tandai Unit Selesai (+20 XP)";
    completeBtn.onclick = function () {
      if (!state.completedUnits) state.completedUnits = {};
      if (!state.completedUnits[unit.id]) {
        state.completedUnits[unit.id] = true;
        bumpStreakAndXp(20);
        showToast("Unit selesai! +20 XP");
      } else {
        showToast("Unit ini sudah pernah diselesaikan.");
      }
      renderUnitDetail(lang, unit);
    };
  }

  const nextBtn = $("nextUnitBtn");
  if (nextBtn) {
    const idx = (lang.units || []).findIndex(function (u) { return u.id === unit.id; });
    const nextUnit = (lang.units || [])[idx + 1];
    nextBtn.classList.toggle("hidden", !nextUnit);
    if (nextUnit) {
      nextBtn.onclick = function () {
        activeUnitId = nextUnit.id;
        renderBelajarPage();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    }
  }
}

function bindBelajarActions() {
  const backBtn = $("backToUnitsBtn");
  if (backBtn) {
    backBtn.addEventListener("click", function () {
      activeUnitId = null;
      renderBelajarPage();
    });
  }
}

/* ================= LATIHAN PAGE ================= */
function renderLatihanPage() {
  renderLangPills("langPills", function () {
    renderLatihanPage();
  });

  const tabs = document.querySelectorAll("#modeTabs .mode-tab");
  tabs.forEach(function (tab) {
    tab.classList.toggle("active", tab.dataset.mode === activePracticeMode);
  });

  const stage = $("practiceStage");
  if (!stage) return;
  const lang = getActiveLang();
  if (!lang) return;

  if (activePracticeMode === "srs") renderSrsMode(stage, lang);
  else if (activePracticeMode === "listening") renderListeningMode(stage, lang);
  else if (activePracticeMode === "builder") renderBuilderMode(stage, lang);
  else renderQuizMode(stage, lang);
}

function bindLatihanActions() {
  const tabs = document.querySelectorAll("#modeTabs .mode-tab");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      activePracticeMode = tab.dataset.mode || "srs";
      renderLatihanPage();
    });
  });
}

function renderSrsMode(stage, lang) {
  const due = getDueCards(lang.id);
  if (due.length === 0) {
    stage.innerHTML =
      '<div class="prompt-box">' +
        '<div class="prompt-big">Semua kartu sudah ter-review!</div>' +
        '<p class="muted-sm mt-2">Tambah kartu baru lewat Custom Deck di Beranda atau coba mode Listening / Quiz.</p>' +
      "</div>";
    return;
  }
  const card = due[0];
  let revealed = false;

  stage.innerHTML =
    '<div class="row-between mb-2">' +
      '<span class="tag info">' + escapeHtml(card.unitTitle) + "</span>" +
      '<span class="muted-sm">Sisa jatuh tempo: ' + due.length + "</span>" +
    "</div>" +
    '<div class="prompt-box">' +
      '<div class="prompt-big">' + escapeHtml(card.word) + "</div>" +
      (card.phonetic ? '<div class="vocab-phonetic mt-1">' + escapeHtml(card.phonetic) + "</div>" : "") +
      '<div class="row-gap mt-3">' +
        '<button id="srsPlay1" type="button" class="btn btn-ghost btn-sm">Dengar 1×</button>' +
        '<button id="srsPlaySlow" type="button" class="btn btn-ghost btn-sm">Pelan 0.75×</button>' +
      "</div>" +
      '<div id="srsAnswerBox" class="hidden mt-3">' +
        '<div style="font-size:1.05rem;font-weight:700">' + escapeHtml(card.meaning) + "</div>" +
        (card.example ? '<div class="muted-sm mt-1">' + escapeHtml(card.example) + "</div>" : "") +
      "</div>" +
    "</div>" +
    '<button id="srsRevealBtn" type="button" class="btn btn-primary w-full">Tampilkan Arti</button>' +
    '<div id="srsRateRow" class="srs-actions hidden">' +
      '<button type="button" class="btn btn-danger btn-sm" data-q="1">Ulang</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-q="3">Sulit</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-q="4">Bagus</button>' +
      '<button type="button" class="btn btn-primary btn-sm" data-q="5">Mudah</button>' +
    "</div>";

  $("srsPlay1").addEventListener("click", function () { speakText(card.word, card.speechLang, 1.0); });
  $("srsPlaySlow").addEventListener("click", function () { speakText(card.word, card.speechLang, 0.75); });
  $("srsRevealBtn").addEventListener("click", function () {
    if (revealed) return;
    revealed = true;
    $("srsAnswerBox").classList.remove("hidden");
    $("srsRevealBtn").classList.add("hidden");
    $("srsRateRow").classList.remove("hidden");
  });
  stage.querySelectorAll("[data-q]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      rateSrsCard(card.key, Number(btn.dataset.q));
      renderSrsMode(stage, lang);
    });
  });
}

function renderListeningMode(stage, lang) {
  const pool = [];
  (lang.units || []).forEach(function (u) {
    (u.listening || []).forEach(function (item) { pool.push(item); });
  });
  if (pool.length === 0) {
    stage.innerHTML = '<p class="muted-sm">Belum ada soal listening untuk bahasa ini.</p>';
    return;
  }
  const item = pool[Math.floor(Math.random() * pool.length)];

  stage.innerHTML =
    '<div class="row-between mb-2">' +
      '<span class="tag info">Listening</span>' +
      '<span class="muted-sm">' + escapeHtml(lang.name) + "</span>" +
    "</div>" +
    '<div class="prompt-box">' +
      '<p class="muted-sm">Dengarkan kalimat berikut lalu pilih transkrip yang benar:</p>' +
      '<div class="row-gap mt-3">' +
        '<button id="lstPlay1" type="button" class="btn btn-primary btn-sm">Putar 1×</button>' +
        '<button id="lstPlaySlow" type="button" class="btn btn-secondary btn-sm">Putar 0.75×</button>' +
      "</div>" +
    "</div>" +
    '<div id="lstOptions" class="option-grid"></div>' +
    '<div id="lstFeedback" class="feedback-box hidden"></div>' +
    '<button id="lstNext" type="button" class="btn btn-secondary mt-3 hidden">Soal Berikutnya</button>';

  $("lstPlay1").addEventListener("click", function () { speakText(item.text, lang.speechLang, 1.0); });
  $("lstPlaySlow").addEventListener("click", function () { speakText(item.text, lang.speechLang, 0.75); });

  const optsEl = $("lstOptions");
  let answered = false;
  (item.choices || []).forEach(function (choice) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "option-btn";
    b.textContent = choice;
    b.addEventListener("click", function () {
      if (answered) return;
      answered = true;
      const ok = choice === item.text;
      b.classList.add(ok ? "correct" : "wrong");
      if (ok) bumpStreakAndXp(10);
      const fb = $("lstFeedback");
      fb.className = "feedback-box " + (ok ? "ok" : "wrong");
      fb.textContent = (ok ? "Benar! (+10 XP) — " : "Kurang tepat. Jawaban: " + item.text + " — ") + "Arti: " + item.meaning;
      fb.classList.remove("hidden");
      $("lstNext").classList.remove("hidden");
    });
    optsEl.appendChild(b);
  });
  $("lstNext").addEventListener("click", function () {
    renderListeningMode(stage, lang);
  });
}

function renderBuilderMode(stage, lang) {
  const pool = [];
  (lang.units || []).forEach(function (u) {
    (u.builder || []).forEach(function (item) { pool.push(item); });
  });
  if (pool.length === 0) {
    stage.innerHTML = '<p class="muted-sm">Belum ada soal Grammar Builder untuk bahasa ini.</p>';
    return;
  }
  const item = pool[Math.floor(Math.random() * pool.length)];
  const bank = item.tokens.slice().sort(function () { return Math.random() - 0.5; });
  const picked = [];

  stage.innerHTML =
    '<div class="row-between mb-2">' +
      '<span class="tag info">Grammar Builder</span>' +
      '<span class="muted-sm">' + escapeHtml(lang.name) + "</span>" +
    "</div>" +
    '<div class="prompt-box">' +
      '<div style="font-weight:700">' + escapeHtml(item.prompt) + "</div>" +
    "</div>" +
    '<div class="muted-sm mb-2">Susunanmu:</div>' +
    '<div id="bAnswer" class="token-answer mb-3"></div>' +
    '<div class="muted-sm mb-2">Pilih kata:</div>' +
    '<div id="bBank" class="token-bank"></div>' +
    '<div class="row-gap mt-3">' +
      '<button id="bCheck" type="button" class="btn btn-primary btn-sm">Cek Jawaban</button>' +
      '<button id="bReset" type="button" class="btn btn-ghost btn-sm">Reset</button>' +
      '<button id="bNext" type="button" class="btn btn-secondary btn-sm hidden">Lanjut</button>' +
    "</div>" +
    '<div id="bFeedback" class="feedback-box hidden"></div>';

  function drawTokens() {
    const ansEl = $("bAnswer");
    const bankEl = $("bBank");
    ansEl.innerHTML = "";
    bankEl.innerHTML = "";
    picked.forEach(function (tok, i) {
      const p = document.createElement("button");
      p.type = "button";
      p.className = "token-pill";
      p.textContent = tok;
      p.addEventListener("click", function () {
        picked.splice(i, 1);
        bank.push(tok);
        drawTokens();
      });
      ansEl.appendChild(p);
    });
    bank.forEach(function (tok, i) {
      const p = document.createElement("button");
      p.type = "button";
      p.className = "token-pill";
      p.textContent = tok;
      p.addEventListener("click", function () {
        bank.splice(i, 1);
        picked.push(tok);
        drawTokens();
      });
      bankEl.appendChild(p);
    });
  }
  drawTokens();

  $("bReset").addEventListener("click", function () {
    while (picked.length) bank.push(picked.pop());
    drawTokens();
    $("bFeedback").classList.add("hidden");
  });

  $("bCheck").addEventListener("click", function () {
    const attempt = picked.join(" ").trim();
    const ok = attempt === item.answer;
    const fb = $("bFeedback");
    fb.className = "feedback-box " + (ok ? "ok" : "wrong");
    fb.textContent = ok ? "Tepat sekali! (+12 XP)" : "Belum pas. Urutan benar: " + item.answer;
    fb.classList.remove("hidden");
    if (ok) {
      bumpStreakAndXp(12);
      $("bNext").classList.remove("hidden");
    }
  });

  $("bNext").addEventListener("click", function () {
    renderBuilderMode(stage, lang);
  });
}

function renderQuizMode(stage, lang) {
  const pool = [];
  (lang.units || []).forEach(function (u) {
    (u.quiz || []).forEach(function (item) { pool.push(item); });
  });
  if (pool.length === 0) {
    stage.innerHTML = '<p class="muted-sm">Belum ada soal kuis untuk bahasa ini.</p>';
    return;
  }
  const item = pool[Math.floor(Math.random() * pool.length)];

  stage.innerHTML =
    '<div class="row-between mb-2">' +
      '<span class="tag info">Kuis Cepat</span>' +
      '<span class="muted-sm">' + escapeHtml(lang.name) + "</span>" +
    "</div>" +
    '<div class="prompt-box">' +
      '<div style="font-size:1.04rem;font-weight:700">' + escapeHtml(item.q) + "</div>" +
    "</div>" +
    '<div id="qOptions" class="option-grid"></div>' +
    '<div id="qFeedback" class="feedback-box hidden"></div>' +
    '<button id="qNext" type="button" class="btn btn-secondary mt-3 hidden">Soal Berikutnya</button>';

  let answered = false;
  const optsEl = $("qOptions");
  (item.options || []).forEach(function (opt, idx) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "option-btn";
    b.textContent = opt;
    b.addEventListener("click", function () {
      if (answered) return;
      answered = true;
      const ok = idx === item.answer;
      b.classList.add(ok ? "correct" : "wrong");
      if (!ok && optsEl.children[item.answer]) {
        optsEl.children[item.answer].classList.add("correct");
      }
      if (ok) bumpStreakAndXp(10);
      const fb = $("qFeedback");
      fb.className = "feedback-box " + (ok ? "ok" : "wrong");
      fb.textContent = (ok ? "Benar! (+10 XP) " : "Kurang tepat. ") + (item.explain || "");
      fb.classList.remove("hidden");
      $("qNext").classList.remove("hidden");
    });
    optsEl.appendChild(b);
  });
  $("qNext").addEventListener("click", function () {
    renderQuizMode(stage, lang);
  });
}

/* ================= TRYOUT PAGE ================= */
function renderTryoutPage() {
  if (tryoutTimer) {
    clearInterval(tryoutTimer);
    tryoutTimer = null;
  }
  renderLangPills("langPills", function () {
    renderTryoutPage();
  });

  const lang = getActiveLang();
  if (!lang) return;

  renderCertSection(lang);

  const stage = $("tryoutStage");
  if (!stage) return;
  const best = state.bestTryout && state.bestTryout[lang.id];

  stage.innerHTML =
    '<div class="row-between">' +
      '<div>' +
        '<h2>Tryout ' + escapeHtml(lang.name) + '</h2>' +
        '<p class="muted-sm mt-1">' + (lang.tryout || []).length + " soal · " + (lang.tryoutMinutes || 5) + " menit · Target lulus " + (lang.passScore || 75) + "%</p>" +
      "</div>" +
      '<span class="tag info">Skor Terbaik: ' + (best != null ? best + "%" : "-") + "</span>" +
    "</div>" +
    '<button id="startTryoutBtn" type="button" class="btn btn-primary mt-3">Mulai Tryout Berwaktu</button>';

  $("startTryoutBtn").addEventListener("click", function () {
    startTryoutSession(stage, lang);
  });
}

function startTryoutSession(stage, lang) {
  const questions = lang.tryout || [];
  if (questions.length === 0) return;

  let index = 0;
  let score = 0;
  let remaining = (lang.tryoutMinutes || 5) * 60;

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function finish() {
    if (tryoutTimer) {
      clearInterval(tryoutTimer);
      tryoutTimer = null;
    }
    const pct = Math.round((score / questions.length) * 100);
    if (!state.bestTryout) state.bestTryout = {};
    const prev = state.bestTryout[lang.id];
    if (prev == null || pct > prev) {
      state.bestTryout[lang.id] = pct;
    }
    bumpStreakAndXp(pct >= (lang.passScore || 75) ? 40 : 15);
    renderCertSection(lang);

    stage.innerHTML =
      '<div class="prompt-box">' +
        '<div class="prompt-big">Skor Kamu: ' + pct + "%</div>" +
        '<p class="muted-sm mt-2">Benar ' + score + " dari " + questions.length + " soal. " +
        (pct >= (lang.passScore || 75) ? "Lulus target! Sertifikat siap diunduh di bawah." : "Terus latihan lalu ulangi tryout.") + "</p>" +
      "</div>" +
      '<button id="retryTryoutBtn" type="button" class="btn btn-primary">Ulangi Tryout</button>';

    $("retryTryoutBtn").addEventListener("click", function () {
      renderTryoutPage();
    });
  }

  function drawQuestion() {
    if (index >= questions.length) {
      finish();
      return;
    }
    const q = questions[index];
    stage.innerHTML =
      '<div class="row-between mb-2">' +
        '<span class="tag info">Soal ' + (index + 1) + "/" + questions.length + "</span>" +
        '<span id="trTimer" class="timer-pill">' + formatTime(remaining) + "</span>" +
      "</div>" +
      '<div class="prompt-box">' +
        '<div style="font-size:1.06rem;font-weight:700">' + escapeHtml(q.q) + "</div>" +
      "</div>" +
      '<div id="trOptions" class="option-grid"></div>';

    const opts = $("trOptions");
    (q.options || []).forEach(function (opt, idx) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "option-btn";
      b.textContent = opt;
      b.addEventListener("click", function () {
        if (idx === q.answer) score += 1;
        index += 1;
        drawQuestion();
      });
      opts.appendChild(b);
    });
  }

  drawQuestion();
  tryoutTimer = setInterval(function () {
    remaining -= 1;
    const tEl = $("trTimer");
    if (tEl) {
      tEl.textContent = formatTime(Math.max(0, remaining));
      if (remaining <= 30) tEl.classList.add("urgent");
    }
    if (remaining <= 0) {
      finish();
    }
  }, 1000);
}

function renderCertSection(lang) {
  const checklist = $("certChecklist");
  const dlBtn = $("downloadCertBtn");
  const canvas = $("certCanvas");

  const doneCount = (lang.units || []).filter(function (u) {
    return !!(state.completedUnits && state.completedUnits[u.id]);
  }).length;
  const totalUnits = (lang.units || []).length;
  const bestScore = state.bestTryout && state.bestTryout[lang.id];
  const passScore = lang.passScore || 75;
  const unitOk = totalUnits > 0 && doneCount >= totalUnits;
  const scoreOk = bestScore != null && bestScore >= passScore;
  const unlocked = unitOk && scoreOk;

  if (checklist) {
    checklist.innerHTML =
      '<div class="check-row"><span>Selesaikan semua unit ' + escapeHtml(lang.name) + '</span>' +
        '<span class="tag ' + (unitOk ? "ok" : "neutral") + '">' + doneCount + "/" + totalUnits + "</span></div>" +
      '<div class="check-row"><span>Skor Tryout minimal ' + passScore + "%</span>" +
        '<span class="tag ' + (scoreOk ? "ok" : "neutral") + '">' + (bestScore != null ? bestScore + "%" : "Belum ada") + "</span></div>";
  }

  if (canvas) {
    drawCertificateCanvas(canvas, lang, state.displayName || "Learner", bestScore || 0, unlocked);
  }

  if (dlBtn) {
    dlBtn.disabled = !unlocked;
    dlBtn.onclick = function () {
      if (!canvas) return;
      const link = document.createElement("a");
      link.download = "ST-Lexicon-" + lang.code + "-Certificate.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("Sertifikat PNG diunduh.");
    };
  }
}

function drawCertificateCanvas(canvas, lang, name, score, unlocked) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = "#0C0E12";
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = unlocked ? "#38BDF8" : "#232834";
  ctx.lineWidth = 8;
  ctx.strokeRect(48, 48, w - 96, h - 96);

  ctx.strokeStyle = "#232834";
  ctx.lineWidth = 2;
  ctx.strokeRect(72, 72, w - 144, h - 144);

  ctx.fillStyle = "#38BDF8";
  ctx.font = "700 28px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ST LEXICON  ·  BY STAREIGN.CV", w / 2, 180);

  ctx.fillStyle = "#F3F4F6";
  ctx.font = "800 68px Inter, sans-serif";
  ctx.fillText("Certificate of Completion", w / 2, 300);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "500 28px Inter, sans-serif";
  ctx.fillText("Dengan ini menyatakan bahwa", w / 2, 410);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 72px Inter, sans-serif";
  ctx.fillText(name, w / 2, 520);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "500 30px Inter, sans-serif";
  ctx.fillText("telah menyelesaikan track " + lang.name + " (" + lang.trackLabel + ")", w / 2, 620);

  ctx.fillStyle = unlocked ? "#34D399" : "#FBBF24";
  ctx.font = "700 34px Inter, sans-serif";
  ctx.fillText(
    unlocked ? "Skor Tryout: " + score + "%  ·  VERIFIED" : "PRATINJAU — SELESAIKAN SYARAT UNTUK MEMBUKA",
    w / 2,
    720
  );

  ctx.fillStyle = "#64748B";
  ctx.font = "500 24px Inter, sans-serif";
  ctx.fillText("Diterbitkan pada " + todayKey() + "  ·  https://stareign.cv/stlexicon/", w / 2, 920);
}

/* ================= BOOT ================= */
function renderCurrentPage() {
  const page = document.body.dataset.page || "home";
  if (page === "home") renderHomePage();
  else if (page === "belajar") renderBelajarPage();
  else if (page === "latihan") renderLatihanPage();
  else if (page === "tryout") renderTryoutPage();
}

function init() {
  initTheme();
  initSidebar();
  const page = document.body.dataset.page || "home";
  if (page === "home") bindHomeActions();
  else if (page === "belajar") bindBelajarActions();
  else if (page === "latihan") bindLatihanActions();
  updateGlobalHud();
  renderCurrentPage();
  initAuthUi();
}

init();