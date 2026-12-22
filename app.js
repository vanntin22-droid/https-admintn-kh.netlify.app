(() => {
  const STORAGE_KEY = "watchamovie_kh_movies_v6";
  const FAV_KEY = "watchamovie_kh_favorites_v1";
  const VIP_KEY = "admintn_vip_status_v1";
  const USED_CODES_KEY = "admintn_used_codes_v1";
  const ADMIN_HISTORY_KEY = "admintn_admin_codes_v1";

  // Admin PIN & Secret (អាចកែប្តូរ PIN នៅទីនេះ)
  const ADMIN_PIN = "2026";
  const VIP_CODE_SECRET = "ADMINTN_KH_VIP_SECRET_2026";

  const VIP_PLANS = {
    "1d": { key: "1d", tag: "1D", months: 0, days: 1, price: 0.1, priceText: "$0.10", durationText: "១ ថ្ងៃ", label: "កញ្ចប់ VIP ១ ថ្ងៃ" },
    "1m": { key: "1m", tag: "1M", months: 1, days: 30, price: 5, priceText: "$5", durationText: "១ ខែ", label: "កញ្ចប់ VIP ១ ខែ" },
    "2m": { key: "2m", tag: "2M", months: 2, days: 60, price: 8, priceText: "$8", durationText: "២ ខែ", label: "កញ្ចប់ VIP ២ ខែ" },
    "3m": { key: "3m", tag: "3M", months: 3, days: 90, price: 13, priceText: "$13", durationText: "៣ ខែ", label: "កញ្ចប់ VIP ៣ ខែ" }
  };

  const BANK_QRS = {
    aba: {
      img: "qr-aba.jpg",
      label: "ABA PAY — YIN VICHHEKA",
      downloadName: "AdminTN-ABA-QR.jpg"
    },
    acleda: {
      img: "qr-acleda.jpg",
      label: "អេស៊ីលីដា (ACLEDA) — YIN VICHHEKA",
      downloadName: "AdminTN-ACLEDA-QR.jpg"
    }
  };

  const CATEGORY_LABELS = {
    all: "រឿងពេញនិយមទាំងអស់",
    free: "🎁 រឿងមើលឥតគិតថ្លៃ (FREE)",
    vip: "👑 រឿងពិសេស VIP",
    ai: "រឿង AI ថ្មីៗ",
    khmer: "រឿង AI ថ្មីៗ",
    action: "សកម្មភាព",
    romance: "មនោសញ្ចេតនា",
    comedy: "កំប្លែង",
    horror: "អាថ៌កំបាំង / ភ័យរន្ធត់",
    animation: "គំនូរជីវចល"
  };

  const DEFAULT_POSTER = "logo-192.png";

  // ពិនិត្យថាតើកំពុងបើកលើម៉ាស៊ីនមេ (localhost / 127.0.0.1 / ឯកសារក្នុងម៉ាស៊ីន) ឬអត់
  const isHostMachine =
    location.protocol === "file:" ||
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1" ||
    location.hostname === "::1";

  // State
  let movies = loadMovies();
  let favorites = loadFavorites();
  let currentCategory = "all";
  let onlyFavorites = false;
  let searchQuery = "";
  let sortBy = "newest";
  let activeMovieId = null;

  // DOM Elements
  const movieGrid = document.getElementById("movieGrid");
  const emptyState = document.getElementById("emptyState");
  const sectionTitle = document.getElementById("sectionTitle");
  const movieCountText = document.getElementById("movieCountText");
  const favCountEl = document.getElementById("favCount");

  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const sortSelect = document.getElementById("sortSelect");
  const categoryPills = document.getElementById("categoryPills");
  const favoritesFilterBtn = document.getElementById("favoritesFilterBtn");
  const openVipBtn = document.getElementById("openVipBtn");
  const vipBtnText = document.getElementById("vipBtnText");
  const openAdminBtn = document.getElementById("openAdminBtn");
  const installAppBtn = document.getElementById("installAppBtn");
  const brandHome = document.getElementById("brandHome");

  // VIP Modal Elements
  const vipModal = document.getElementById("vipModal");
  const closeVipModalBtn = document.getElementById("closeVipModalBtn");
  const vipModalSubtitle = document.getElementById("vipModalSubtitle");
  const vipActiveBox = document.getElementById("vipActiveBox");
  const vipExpiryText = document.getElementById("vipExpiryText");
  const cancelVipDemoBtn = document.getElementById("cancelVipDemoBtn");
  const vipPlansEl = document.getElementById("vipPlans");
  const vipCheckoutEl = document.getElementById("vipCheckout");
  const checkoutPlanTitle = document.getElementById("checkoutPlanTitle");
  const checkoutPlanPrice = document.getElementById("checkoutPlanPrice");
  const backToPlansBtn = document.getElementById("backToPlansBtn");
  const vipCodeInput = document.getElementById("vipCodeInput");
  const redeemVipCodeBtn = document.getElementById("redeemVipCodeBtn");
  const tabAbaBtn = document.getElementById("tabAbaBtn");
  const tabAcledaBtn = document.getElementById("tabAcledaBtn");
  const paymentQrImg = document.getElementById("paymentQrImg");
  const qrBankLabel = document.getElementById("qrBankLabel");
  const downloadQrBtn = document.getElementById("downloadQrBtn");
  const vipReceiptForm = document.getElementById("vipReceiptForm");
  const vipBuyerContact = document.getElementById("vipBuyerContact");
  const vipReceiptFile = document.getElementById("vipReceiptFile");
  const submitReceiptBtn = document.getElementById("submitReceiptBtn");
  const buyerAutoCodeBox = document.getElementById("buyerAutoCodeBox");
  const buyerAutoCodeText = document.getElementById("buyerAutoCodeText");
  const buyerAutoCodeMeta = document.getElementById("buyerAutoCodeMeta");
  const copyBuyerCodeBtn = document.getElementById("copyBuyerCodeBtn");
  const startWatchingVipBtn = document.getElementById("startWatchingVipBtn");
  const adminOrdersList = document.getElementById("adminOrdersList");
  const refreshOrdersBtn = document.getElementById("refreshOrdersBtn");

  let selectedBank = "aba";
  let lastBuyerAutoCode = "";

  // Admin Modal Elements
  const adminModal = document.getElementById("adminModal");
  const closeAdminModalBtn = document.getElementById("closeAdminModalBtn");
  const adminPinForm = document.getElementById("adminPinForm");
  const adminPinInput = document.getElementById("adminPinInput");
  const adminPanelBody = document.getElementById("adminPanelBody");
  const adminQuickPlans = document.getElementById("adminQuickPlans");
  const adminBuyerName = document.getElementById("adminBuyerName");
  const adminStartDate = document.getElementById("adminStartDate");
  const adminExpiryDate = document.getElementById("adminExpiryDate");
  const generateCodeBtn = document.getElementById("generateCodeBtn");
  const adminCodeResult = document.getElementById("adminCodeResult");
  const generatedCodeText = document.getElementById("generatedCodeText");
  const generatedCodeMeta = document.getElementById("generatedCodeMeta");
  const copyCodeOnlyBtn = document.getElementById("copyCodeOnlyBtn");
  const copyFullMsgBtn = document.getElementById("copyFullMsgBtn");
  const adminHistoryList = document.getElementById("adminHistoryList");
  const clearAdminHistoryBtn = document.getElementById("clearAdminHistoryBtn");

  let selectedVipPlan = "2m";
  let adminSelectedPlan = "2m";
  let pendingVipMovieId = null;
  let adminUnlocked = false;
  let lastGeneratedEntry = null;

  // Hero Elements
  const heroBackdrop = document.getElementById("heroBackdrop");
  const heroQuality = document.getElementById("heroQuality");
  const heroYear = document.getElementById("heroYear");
  const heroTitle = document.getElementById("heroTitle");
  const heroMeta = document.getElementById("heroMeta");
  const heroDesc = document.getElementById("heroDesc");
  const heroWatchBtn = document.getElementById("heroWatchBtn");
  const heroFavBtn = document.getElementById("heroFavBtn");

  // Player Modal
  const playerModal = document.getElementById("playerModal");
  const closePlayerBtn = document.getElementById("closePlayerBtn");
  const playerTitle = document.getElementById("playerTitle");
  const playerMeta = document.getElementById("playerMeta");
  const videoStage = document.getElementById("videoStage");
  const playerBadges = document.getElementById("playerBadges");
  const playerDesc = document.getElementById("playerDesc");
  const playerFavBtn = document.getElementById("playerFavBtn");
  const playerDeleteBtn = document.getElementById("playerDeleteBtn");
  const modeAutoBtn = document.getElementById("modeAutoBtn");
  const modeLandscapeBtn = document.getElementById("modeLandscapeBtn");
  const modePortraitBtn = document.getElementById("modePortraitBtn");
  const toggleFitBtn = document.getElementById("toggleFitBtn");
  const fullscreenBtn = document.getElementById("fullscreenBtn");

  let playerOrientationMode = "auto"; // "auto" | "landscape" | "portrait"
  let videoIsCover = false;
  let detectedVideoOrientation = "landscape";

  // Add Movie Modal
  const addMovieModal = document.getElementById("addMovieModal");
  const openAddMovieBtn = document.getElementById("openAddMovieBtn");
  const closeAddModalBtn = document.getElementById("closeAddModalBtn");
  const cancelAddBtn = document.getElementById("cancelAddBtn");
  const addMovieForm = document.getElementById("addMovieForm");
  const inputDuration = document.getElementById("inputDuration");
  const durationStatus = document.getElementById("durationStatus");
  const inputVideoFile = document.getElementById("inputVideoFile");
  const inputVideoUrl = document.getElementById("inputVideoUrl");
  const autoPosterPreview = document.getElementById("autoPosterPreview");
  const autoPosterImg = document.getElementById("autoPosterImg");
  const autoPosterNote = document.getElementById("autoPosterNote");
  const uploadProgressBox = document.getElementById("uploadProgressBox");
  const uploadProgressLabel = document.getElementById("uploadProgressLabel");
  const uploadProgressPercent = document.getElementById("uploadProgressPercent");
  const uploadProgressFill = document.getElementById("uploadProgressFill");
  const inputCompletion = document.getElementById("inputCompletion");

  let autoCapturedPoster = "";

  // Data Tools
  const hostUploadBar = document.getElementById("hostUploadBar");
  const quickUploadBtn = document.getElementById("quickUploadBtn");
  const copyPhoneLinkBtn = document.getElementById("copyPhoneLinkBtn");
  let serverPublicUrl = "";
  const dataToolsEl = document.querySelector(".data-tools");
  const exportBtn = document.getElementById("exportBtn");
  const resetDataBtn = document.getElementById("resetDataBtn");
  const emptyResetBtn = document.getElementById("emptyResetBtn");
  const toastEl = document.getElementById("toast");

  // លាក់ប៊ូតុង Upload / លុបរឿង / គ្រប់គ្រងទិន្នន័យ សម្រាប់ឧបករណ៍ផ្សេងក្រៅពីម៉ាស៊ីនមេ
  if (!isHostMachine) {
    if (openAddMovieBtn) openAddMovieBtn.classList.add("hidden");
    if (playerDeleteBtn) playerDeleteBtn.classList.add("hidden");
    if (dataToolsEl) dataToolsEl.classList.add("hidden");
  } else if (hostUploadBar) {
    hostUploadBar.classList.remove("hidden");
  }

  document.getElementById("footerYear").textContent = new Date().getFullYear();

  function loadMovies() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (err) {
      console.warn("Could not load saved movies:", err);
    }
    return [...(window.DEFAULT_MOVIES || [])];
  }

  let serverAvailable = false;
  let isNetlifyDb = false;

  function canManageMovies() {
    return isHostMachine;
  }

  function updateHostControlsVisibility() {
    const allowed = canManageMovies();
    if (openAddMovieBtn) openAddMovieBtn.classList.toggle("hidden", !allowed);
    if (playerDeleteBtn) playerDeleteBtn.classList.toggle("hidden", !allowed);
    if (dataToolsEl) dataToolsEl.classList.toggle("hidden", !isHostMachine);
    if (hostUploadBar) hostUploadBar.classList.toggle("hidden", !isHostMachine);
  }

  async function fetchMoviesFromServer() {
    if (location.protocol === "file:") return;
    try {
      const res = await fetch("/api/movies", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data && Array.isArray(data.movies)) {
        serverAvailable = true;
        isNetlifyDb = data.source === "netlify-database";
        movies = data.movies;
        if (data.publicUrl && copyPhoneLinkBtn && isHostMachine) {
          serverPublicUrl = data.publicUrl;
          copyPhoneLinkBtn.classList.remove("hidden");
          copyPhoneLinkBtn.title = serverPublicUrl;
        }
        updateHostControlsVisibility();
        saveMovies();
        renderHero();
        renderGrid();
      }
    } catch (_) {
      // Static hosting fallback
    }
  }

  function uploadVideoFileToServer(file, onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/upload-video");
      xhr.setRequestHeader("X-File-Name", encodeURIComponent(file.name));
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && typeof onProgress === "function") {
          const pct = Math.min(95, Math.round((ev.loaded / ev.total) * 95));
          onProgress(pct);
        }
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText);
            if (data && data.url) return resolve(data.url);
          } catch (_) { }
        }
        reject(new Error("Upload failed"));
      };
      xhr.onerror = () => reject(new Error("Network error"));
      xhr.send(file);
    });
  }

  function saveMovies() {
    try {
      // Exclude temporary blob: URLs from breaking persistence check, still save metadata
      localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
    } catch (err) {
      console.warn("LocalStorage quota exceeded:", err);
      showToast("ចំណាំ៖ ទំហំផ្ទុកក្នុង Browser ពេញ — រឿងនេះត្រូវបានបន្ថែមសម្រាប់ Session នេះ។");
    }
  }

  function loadFavorites() {
    try {
      const saved = localStorage.getItem(FAV_KEY);
      if (saved) return new Set(JSON.parse(saved));
    } catch (_) { }
    return new Set();
  }

  function saveFavorites() {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify([...favorites]));
    } catch (_) { }
  }

  function loadVipStatus() {
    try {
      const saved = localStorage.getItem(VIP_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.expiresAt && parsed.expiresAt > Date.now()) {
          return parsed;
        }
      }
    } catch (_) { }
    return null;
  }

  function isVipActive() {
    return !!loadVipStatus();
  }

  function getVipDaysLeft() {
    const status = loadVipStatus();
    if (!status) return 0;
    const msLeft = Math.max(0, status.expiresAt - Date.now());
    return Math.max(1, Math.ceil(msLeft / (24 * 60 * 60 * 1000)));
  }

  function formatVipRemainingLabel(expiresAt) {
    const msLeft = Math.max(0, expiresAt - Date.now());
    const totalHours = Math.ceil(msLeft / (60 * 60 * 1000));
    if (totalHours <= 24) {
      return `1 ថ្ងៃ (${totalHours} ម៉ោង)`;
    }
    const days = Math.ceil(msLeft / (24 * 60 * 60 * 1000));
    return `${days} ថ្ងៃ`;
  }

  function computeVipSig(planTag, yymmdd, nonce) {
    const raw = `${VIP_CODE_SECRET}|${planTag}|${yymmdd}|${nonce}`;
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 46656).toString(36).toUpperCase().padStart(3, "0");
  }

  function randomNonce(len) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < len; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  function toIsoDateInput(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function addPlanDuration(isoStart, planKey) {
    const plan = VIP_PLANS[planKey] || VIP_PLANS["1m"];
    const [y, m, d] = isoStart.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    if (plan.months > 0) {
      dt.setMonth(dt.getMonth() + plan.months);
    } else {
      dt.setDate(dt.getDate() + (plan.days || 1));
    }
    return toIsoDateInput(dt);
  }

  function formatDisplayDate(isoDate) {
    const [y, m, d] = isoDate.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("km-KH", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  }

  function generateSignedVipCode(planKey, expiryIso) {
    const plan = VIP_PLANS[planKey] || VIP_PLANS["1m"];
    const planTag = plan.tag;
    const [y, m, d] = expiryIso.split("-");
    const yymmdd = `${y.slice(-2)}${m}${d}`;
    const nonce = randomNonce(3);
    const sig = computeVipSig(planTag, yymmdd, nonce);
    return `TN-${planTag}-${yymmdd}-${nonce}-${sig}`;
  }

  function verifySignedVipCode(rawCode) {
    const code = rawCode.trim().toUpperCase();
    const parts = code.split("-");
    if (parts.length !== 5 || parts[0] !== "TN") {
      return { ok: false, error: "ទម្រង់កូដ VIP មិនត្រឹមត្រូវទេ!" };
    }
    const [, planTag, yymmdd, nonce, sig] = parts;
    if (!/^(1D|[123]M)$/.test(planTag) || !/^\d{6}$/.test(yymmdd) || !/^[A-Z0-9]{3}$/.test(nonce)) {
      return { ok: false, error: "លេខកូដ VIP មិនត្រឹមត្រូវទេ!" };
    }
    const expectedSig = computeVipSig(planTag, yymmdd, nonce);
    if (sig !== expectedSig) {
      return { ok: false, error: "លេខកូដ VIP មិនត្រឹមត្រូវ ឬត្រូវបានកែប្រែ!" };
    }

    const yy = parseInt(yymmdd.slice(0, 2), 10);
    const mm = parseInt(yymmdd.slice(2, 4), 10);
    const dd = parseInt(yymmdd.slice(4, 6), 10);
    const expiryDate = new Date(2000 + yy, mm - 1, dd, 23, 59, 59, 999);
    if (isNaN(expiryDate.getTime()) || expiryDate.getTime() <= Date.now()) {
      return { ok: false, error: "កូដ VIP នេះផុតកំណត់ប្រើប្រាស់ហើយ!" };
    }

    const usedCodes = loadUsedCodes();
    if (usedCodes.includes(code)) {
      return { ok: false, error: "កូដ VIP នេះត្រូវបានប្រើប្រាស់រួចហើយ!" };
    }

    const planKey = planTag.toLowerCase();
    return { ok: true, code, planKey, expiresAt: expiryDate.getTime() };
  }

  function loadUsedCodes() {
    try {
      const saved = localStorage.getItem(USED_CODES_KEY);
      if (saved) return JSON.parse(saved);
    } catch (_) { }
    return [];
  }

  function markCodeUsed(code) {
    const list = loadUsedCodes();
    if (!list.includes(code)) {
      list.push(code);
      try {
        localStorage.setItem(USED_CODES_KEY, JSON.stringify(list));
      } catch (_) { }
    }
  }

  function loadAdminHistory() {
    try {
      const saved = localStorage.getItem(ADMIN_HISTORY_KEY);
      if (saved) return JSON.parse(saved);
    } catch (_) { }
    return [];
  }

  function saveAdminHistory(list) {
    try {
      localStorage.setItem(ADMIN_HISTORY_KEY, JSON.stringify(list.slice(0, 50)));
    } catch (_) { }
  }

  function resolvePlan(planKeyOrMonths) {
    if (VIP_PLANS[planKeyOrMonths]) return VIP_PLANS[planKeyOrMonths];
    if (planKeyOrMonths === 0 || planKeyOrMonths === "0") return VIP_PLANS["1d"];
    return VIP_PLANS[`${planKeyOrMonths}m`] || VIP_PLANS["1m"];
  }

  function activateVipWithExpiry(planKeyOrMonths, expiresAt, codeUsed) {
    const plan = resolvePlan(planKeyOrMonths);
    const status = {
      planKey: plan.key,
      months: plan.months,
      price: plan.price,
      label: plan.label,
      code: codeUsed || "",
      activatedAt: Date.now(),
      expiresAt
    };

    try {
      localStorage.setItem(VIP_KEY, JSON.stringify(status));
    } catch (_) { }
    if (codeUsed) markCodeUsed(codeUsed);

    updateVipUI();
    closeVipModal();
    const expStr = new Date(expiresAt).toLocaleDateString("km-KH", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
    showToast(`👑 បើក ${plan.label} ជោគជ័យ! ផុតកំណត់ថ្ងៃទី ${expStr}`);

    if (pendingVipMovieId) {
      const targetId = pendingVipMovieId;
      pendingVipMovieId = null;
      openPlayer(targetId);
    }
  }

  function setQrBank(bankKey) {
    selectedBank = bankKey === "acleda" ? "acleda" : "aba";
    const bank = BANK_QRS[selectedBank] || BANK_QRS.aba;
    paymentQrImg.src = bank.img;
    qrBankLabel.textContent = bank.label;
    downloadQrBtn.href = bank.img;
    downloadQrBtn.download = bank.downloadName;
    tabAbaBtn.classList.toggle("active", selectedBank === "aba");
    tabAcledaBtn.classList.toggle("active", selectedBank === "acleda");
  }

  async function verifyVipNotRevoked() {
    const status = loadVipStatus();
    if (!status || !status.code || location.protocol === "file:") return;
    try {
      const res = await fetch(`/api/vip-orders?code=${encodeURIComponent(status.code)}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.found && data.status === "revoked") {
        localStorage.removeItem(VIP_KEY);
        updateVipUI();
        showToast("⚠ សមាជិកភាព VIP របស់អ្នកត្រូវបានបិទដោយ Admin (សូមទាក់ទង Admin)។");
      }
    } catch (_) {}
  }

  async function loadAdminOrders() {
    if (!adminOrdersList) return;
    if (location.protocol === "file:" || !isNetlifyDb) {
      adminOrdersList.innerHTML = `<div class="admin-history-sub">មើលវិក្កយបត្រភ្ញៀវបាននៅលើ https://admintn-kh.netlify.app</div>`;
      return;
    }
    adminOrdersList.innerHTML = `<div class="admin-history-sub">កំពុងទាញយកវិក្កយបត្រភ្ញៀវ...</div>`;
    try {
      const res = await fetch("/api/vip-orders", {
        headers: { "X-Admin-Pin": ADMIN_PIN },
        cache: "no-store"
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      const orders = (data && data.orders) || [];
      if (orders.length === 0) {
        adminOrdersList.innerHTML = `<div class="admin-history-sub">មិនទាន់មានភ្ញៀវ Upload វិក្កយបត្រនៅឡើយទេ។</div>`;
        return;
      }
      adminOrdersList.innerHTML = "";
      orders.forEach((ord) => {
        const isRevoked = ord.status === "revoked";
        const row = document.createElement("div");
        row.className = `admin-order-item ${isRevoked ? "is-revoked" : ""}`;
        row.innerHTML = `
          <img src="${escapeAttr(ord.receipt_image)}" alt="Receipt" class="admin-order-thumb" title="ចុចដើម្បីមើលរូបធំ" />
          <div class="admin-order-info">
            <div class="admin-history-code">${escapeHtml(ord.code)} ${isRevoked ? "(បានបិទ)" : "✓"}</div>
            <div class="admin-history-sub">${escapeHtml(ord.label)} ($${ord.price}) • ${escapeHtml((ord.bank || "aba").toUpperCase())} • ${escapeHtml(ord.buyer_contact)}</div>
          </div>
          <button type="button" class="btn btn-sm ${isRevoked ? "btn-glass" : "btn-danger-outline"}">${isRevoked ? "បើកវិញ" : "🚫 បិទ VIP"}</button>
        `;
        row.querySelector("img").addEventListener("click", () => {
          const w = window.open("");
          if (w) {
            w.document.write(`<title>Receipt - ${escapeHtml(ord.buyer_contact)}</title><body style="margin:0;background:#000;display:grid;place-items:center;min-height:100vh;"><img src="${escapeAttr(ord.receipt_image)}" style="max-width:100%;max-height:100vh;" /></body>`);
          }
        });
        row.querySelector("button").addEventListener("click", async () => {
          const nextStatus = isRevoked ? "active" : "revoked";
          await fetch("/api/vip-orders", {
            method: "PATCH",
            headers: { "Content-Type": "application/json", "X-Admin-Pin": ADMIN_PIN },
            body: JSON.stringify({ id: ord.id, status: nextStatus })
          });
          showToast(nextStatus === "revoked" ? `🚫 បានបិទ VIP កូដ ${ord.code}` : `✓ បានបើក VIP កូដ ${ord.code} ឡើងវិញ`);
          loadAdminOrders();
        });
        adminOrdersList.appendChild(row);
      });
    } catch (_) {
      adminOrdersList.innerHTML = `<div class="admin-history-sub">មិនអាចទាញយកវិក្កយបត្របានទេ។</div>`;
    }
  }

  function syncAdminDatesAndAutoCode(keepCustomExpiry) {
    const startVal = adminStartDate.value || toIsoDateInput(new Date());
    adminStartDate.value = startVal;
    const planKey = adminSelectedPlan || "2m";
    const plan = VIP_PLANS[planKey] || VIP_PLANS["2m"];
    if (!keepCustomExpiry || !adminExpiryDate.value) {
      adminExpiryDate.value = addPlanDuration(startVal, planKey);
    }

    adminQuickPlans.querySelectorAll(".admin-plan-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.plan === planKey);
    });

    const expiryIso = adminExpiryDate.value;
    const code = generateSignedVipCode(planKey, expiryIso);
    lastGeneratedEntry = {
      code,
      planKey,
      months: plan.months,
      price: plan.price,
      priceText: plan.priceText,
      label: plan.label,
      buyer: adminBuyerName.value.trim(),
      startDisplay: formatDisplayDate(startVal),
      expiryDisplay: formatDisplayDate(expiryIso),
      createdAt: Date.now()
    };

    generatedCodeText.textContent = code;
    generatedCodeMeta.textContent = `${plan.label} (${plan.priceText}) • ចាប់ពី ${lastGeneratedEntry.startDisplay} ដល់ ${lastGeneratedEntry.expiryDisplay}`;
    adminCodeResult.classList.remove("hidden");
  }

  function saveCurrentCodeToHistory() {
    if (!lastGeneratedEntry) return;
    lastGeneratedEntry.buyer = adminBuyerName.value.trim();
    const history = loadAdminHistory();
    if (!history.some((h) => h.code === lastGeneratedEntry.code)) {
      history.unshift({ ...lastGeneratedEntry });
      saveAdminHistory(history);
      renderAdminHistory();
    }
    if (isNetlifyDb) {
      const [y, m, d] = (adminExpiryDate.value || "").split("-").map(Number);
      const expiresAt = y && m && d ? new Date(y, m - 1, d, 23, 59, 59, 999).getTime() : Date.now() + 30 * 86400000;
      fetch("/api/vip-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Pin": ADMIN_PIN },
        body: JSON.stringify({ ...lastGeneratedEntry, expiresAt })
      }).catch(() => { });
    }
  }

  function renderAdminHistory() {
    const list = loadAdminHistory();
    if (list.length === 0) {
      adminHistoryList.innerHTML = `<div class="admin-history-sub">មិនទាន់មានកូដដែលបានបង្កើតនៅឡើយទេ។</div>`;
      return;
    }
    adminHistoryList.innerHTML = "";
    list.forEach((item) => {
      const row = document.createElement("div");
      row.className = "admin-history-item";
      row.innerHTML = `
        <div>
          <div class="admin-history-code">${escapeHtml(item.code)}</div>
          <div class="admin-history-sub">${escapeHtml(item.label)} ($${item.price}) • ផុតកំណត់ ${escapeHtml(item.expiryDisplay)}${item.buyer ? " • " + escapeHtml(item.buyer) : ""}</div>
        </div>
        <button type="button" class="btn btn-sm btn-ghost">Copy</button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        copyText(item.code, "បាន Copy កូដ " + item.code);
      });
      adminHistoryList.appendChild(row);
    });
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => showToast("សូម Copy កូដដោយដៃ៖ " + text)
      );
    } else {
      showToast("កូដ៖ " + text);
    }
  }

  function openAdminModal() {
    adminModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    if (adminUnlocked) {
      adminPinForm.classList.add("hidden");
      adminPanelBody.classList.remove("hidden");
      syncAdminDatesAndAutoCode(false);
      renderAdminHistory();
      loadAdminOrders();
    } else {
      adminPinInput.value = "";
      adminPinForm.classList.remove("hidden");
      adminPanelBody.classList.add("hidden");
      setTimeout(() => adminPinInput.focus(), 50);
    }
  }

  function closeAdminModal() {
    adminModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function clearVipStatus() {
    try {
      localStorage.removeItem(VIP_KEY);
    } catch (_) { }
    updateVipUI();
    showToast("បានបិទស្ថានភាព VIP សាកល្បងរួចរាល់");
  }

  function updateVipUI() {
    const status = loadVipStatus();
    if (status) {
      const days = getVipDaysLeft();
      const remLabel = formatVipRemainingLabel(status.expiresAt);
      vipBtnText.textContent = `VIP (${days} ថ្ងៃ)`;
      const expDate = new Date(status.expiresAt).toLocaleString("km-KH", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
      vipExpiryText.textContent = `${status.label} — នៅសល់ ${remLabel} (ផុតកំណត់៖ ${expDate})`;
      vipActiveBox.classList.remove("hidden");
      if (cancelVipDemoBtn) {
        cancelVipDemoBtn.classList.toggle("hidden", !isHostMachine);
      }
    } else {
      vipBtnText.textContent = "ទិញ VIP";
      vipActiveBox.classList.add("hidden");
    }
    if (movieGrid) renderGrid();
  }

  function openVipModal(lockedMovie) {
    updateVipUI();
    vipCheckoutEl.classList.add("hidden");
    vipPlansEl.classList.remove("hidden");
    vipCodeInput.value = "";

    if (lockedMovie) {
      pendingVipMovieId = lockedMovie.id;
      vipModalSubtitle.textContent = `🔒 រឿង "${lockedMovie.title}" សម្រាប់សមាជិក VIP — សូមជ្រើសរើសកញ្ចប់ VIP ដើម្បីមើលភ្លាមៗ!`;
    } else {
      pendingVipMovieId = null;
      vipModalSubtitle.textContent = "ជ្រើសរើសកញ្ចប់ VIP ដើម្បីមើលរឿងពិសេស 4K UHD & Full HD ឥតកំណត់";
    }

    vipModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeVipModal() {
    vipModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function showVipCheckout(planKey) {
    const plan = VIP_PLANS[planKey] || VIP_PLANS["2m"];
    selectedVipPlan = plan.key;
    checkoutPlanTitle.textContent = plan.label;
    checkoutPlanPrice.textContent = `ទឹកប្រាក់ត្រូវបង់៖ ${plan.priceText} (${plan.durationText})`;
    if (vipReceiptForm) {
      vipReceiptForm.reset();
      vipReceiptForm.classList.remove("hidden");
    }
    if (buyerAutoCodeBox) buyerAutoCodeBox.classList.add("hidden");
    setQrBank("aba");
    vipPlansEl.classList.add("hidden");
    vipCheckoutEl.classList.remove("hidden");
  }

  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 3200);
  }

  function getFeaturedMovie() {
    return movies.find((m) => m.featured) || movies[0] || null;
  }

  function renderHero() {
    const featured = getFeaturedMovie();
    if (!featured) return;

    const bgUrl = featured.backdrop || featured.poster || DEFAULT_POSTER;
    heroBackdrop.style.backgroundImage = `url("${bgUrl}")`;
    heroQuality.textContent = featured.quality || "Full HD";
    heroYear.textContent = featured.year || "2026";
    heroTitle.textContent = featured.title;
    heroMeta.textContent = `${featured.categoryLabel || CATEGORY_LABELS[featured.category] || "ភាពយន្ត"} • ${featured.duration || "HD"} • ★ ${Number(featured.rating || 8.5).toFixed(1)}`;
    heroDesc.textContent = featured.description || "";

    const isFav = favorites.has(featured.id);
    heroFavBtn.innerHTML = isFav ? "<span>❤</span> បានរក្សាទុកក្នុងពេញចិត្ត" : "<span>♡</span> រក្សាទុកមើលពេលក្រោយ";

    heroWatchBtn.onclick = () => openPlayer(featured.id);
    heroFavBtn.onclick = () => {
      toggleFavorite(featured.id);
      renderHero();
    };
  }

  function getFilteredMovies() {
    const q = searchQuery.trim().toLowerCase();

    let list = movies.filter((m) => {
      if (onlyFavorites && !favorites.has(m.id)) return false;
      if (currentCategory === "free") {
        if (m.vip) return false;
      } else if (currentCategory === "vip") {
        if (!m.vip) return false;
      } else if (currentCategory !== "all" && m.category !== currentCategory) {
        return false;
      }
      if (q) {
        const hay = `${m.title || ""} ${m.englishTitle || ""} ${m.description || ""} ${m.categoryLabel || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "rating") {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === "title") {
      list.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    } else {
      list.sort((a, b) => (b.year || 0) - (a.year || 0));
    }

    return list;
  }

  function renderGrid() {
    const list = getFilteredMovies();

    if (onlyFavorites) {
      sectionTitle.textContent = "❤ រឿងពេញចិត្តរបស់អ្នក";
    } else {
      sectionTitle.textContent = CATEGORY_LABELS[currentCategory] || "រឿងទាំងអស់";
    }

    movieCountText.textContent = `សរុប ${list.length} រឿង`;
    favCountEl.textContent = favorites.size;
    favoritesFilterBtn.classList.toggle("active", onlyFavorites);

    if (list.length === 0) {
      movieGrid.innerHTML = "";
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");
    movieGrid.innerHTML = "";

    const userHasVip = isVipActive();

    list.forEach((movie) => {
      const card = document.createElement("article");
      card.className = "movie-card";
      const isFav = favorites.has(movie.id);
      const isUploading = typeof movie.uploadPercent === "number" && movie.uploadPercent < 100;
      const completionPct = typeof movie.completionPercent === "number" ? movie.completionPercent : 100;
      const isComplete = !isUploading && completionPct >= 100;
      const isVipLocked = Boolean(movie.vip) && !userHasVip;
      const shownPct = isUploading ? movie.uploadPercent : completionPct;

      card.innerHTML = `
        <div class="poster-wrap">
          <img src="${escapeAttr(movie.poster || DEFAULT_POSTER)}" alt="${escapeAttr(movie.title)}" loading="lazy" decoding="async" />
          <span class="card-badge-top">${escapeHtml(movie.quality || "HD")}</span>
          <button type="button" class="card-fav-btn ${isFav ? "is-fav" : ""}" aria-label="ពេញចិត្ត" title="ពេញចិត្ត">
            ${isFav ? "❤" : "♡"}
          </button>
          <span class="card-rating">★ ${Number(movie.rating || 8.5).toFixed(1)}</span>
          ${movie.vip ? `<span class="card-vip-badge">${isVipLocked ? "🔒 VIP" : "🔓 VIP"}</span>` : `<span class="card-free-badge">FREE</span>`}
          ${!isComplete ? `
            <div class="card-uploading-overlay">
              <div class="card-uploading-pct">${shownPct}%</div>
              <div class="card-uploading-text">${isUploading ? "កំពុង Upload រឿង..." : "មិនទាន់ពេញ 100% (រង់ចាំ)"}</div>
              <div class="card-progress-track">
                <div class="card-progress-fill" style="width: ${shownPct}%"></div>
              </div>
            </div>
          ` : (isVipLocked ? `
            <div class="card-vip-lock-overlay">
              <div class="vip-lock-circle" aria-hidden="true">🔒</div>
              <span class="vip-lock-label">ជាប់សោ VIP • ទិញ VIP ដើម្បីដោះសោ</span>
            </div>
          ` : `
            <div class="poster-overlay">
              <div class="play-circle" aria-hidden="true">▶</div>
            </div>
          `)}
        </div>
        <div class="card-body">
          <h3 class="card-title" title="${escapeAttr(movie.title)}">${escapeHtml(movie.title)}</h3>
          <div class="card-meta">
            <span>${escapeHtml(movie.categoryLabel || CATEGORY_LABELS[movie.category] || "")}</span>
            <span>${escapeHtml(movie.duration ? movie.duration + " • " : "")}${escapeHtml(String(movie.year || ""))}</span>
          </div>
          <div class="card-progress-wrap">
            <div class="card-progress-top ${isComplete && !isVipLocked ? "is-complete" : "is-pending"}">
              <span>${
                isUploading
                  ? "កំពុង Upload..."
                  : (!isComplete
                    ? "⏳ មិនទាន់ពេញ (មើលមិនទាន់បាន)"
                    : (isVipLocked
                      ? "🔒 ជាប់សោ VIP • ចុចដើម្បីដោះសោ"
                      : (movie.vip ? "🔓 បានដោះសោ VIP • មើលបាន" : "✓ ពេញ 100% • មើលបាន")))
              }</span>
              <span>${shownPct}%</span>
            </div>
            <div class="card-progress-track">
              <div class="card-progress-fill ${isComplete && !isVipLocked ? "is-complete" : ""}" style="width: ${shownPct}%"></div>
            </div>
          </div>
        </div>
      `;

      const img = card.querySelector("img");
      img.addEventListener("error", () => {
        img.src = DEFAULT_POSTER;
      });

      const favBtn = card.querySelector(".card-fav-btn");
      favBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFavorite(movie.id);
      });

      card.addEventListener("click", () => {
        if (!isComplete) {
          showToast(`⏳ រឿងនេះបាន ${shownPct}% — លុះត្រាតែគ្រប់ 100% ទើបអាចចូលមើលបាន!`);
          return;
        }
        openPlayer(movie.id);
      });
      movieGrid.appendChild(card);
    });
  }

  function toggleFavorite(id) {
    if (favorites.has(id)) {
      favorites.delete(id);
      showToast("បានដកចេញពីបញ្ជីពេញចិត្ត");
    } else {
      favorites.add(id);
      showToast("បានរក្សាទុកក្នុងបញ្ជីពេញចិត្ត ❤");
    }
    saveFavorites();
    renderGrid();
    renderHero();
    if (activeMovieId === id) {
      updatePlayerFavButton(id);
    }
  }

  function updatePlayerFavButton(id) {
    const isFav = favorites.has(id);
    playerFavBtn.textContent = isFav ? "❤ បានរក្សាទុកពេញចិត្ត" : "♡ ពេញចិត្ត";
  }

  // Convert YouTube/Vimeo links into embeddable URLs
  function parseVideoEmbed(url) {
    if (!url) return { type: "none" };
    const trimmed = url.trim();

    // YouTube
    const ytMatch = trimmed.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    if (ytMatch) {
      return {
        type: "iframe",
        isVertical: trimmed.includes("/shorts/"),
        src: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0&vq=hd1080`
      };
    }

    // Vimeo
    const vimeoMatch = trimmed.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      return {
        type: "iframe",
        src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`
      };
    }

    // Google Drive preview
    const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([^/]+)/);
    if (driveMatch) {
      return {
        type: "iframe",
        src: `https://drive.google.com/file/d/${driveMatch[1]}/preview`
      };
    }

    return { type: "video", src: trimmed };
  }

  function applyPlayerLayout() {
    const effective =
      playerOrientationMode === "auto" ? detectedVideoOrientation : playerOrientationMode;

    videoStage.classList.toggle("mode-portrait", effective === "portrait");
    videoStage.classList.toggle("mode-landscape", effective !== "portrait");
    videoStage.classList.toggle("fit-cover", videoIsCover);

    [modeAutoBtn, modeLandscapeBtn, modePortraitBtn].forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === playerOrientationMode);
    });

    toggleFitBtn.textContent = videoIsCover ? "⤢ ពេញស៊ុម (Fill)" : "▣ សមាមាត្រដើម (Fit)";
  }

  function formatResolutionQuality(width, height) {
    const maxDim = Math.max(width || 0, height || 0);
    const minDim = Math.min(width || 0, height || 0);
    if (maxDim >= 3840 || minDim >= 2160) return `4K UHD (${width}×${height})`;
    if (maxDim >= 1920 || minDim >= 1080) return `Full HD (${width}×${height})`;
    if (maxDim >= 1280 || minDim >= 720) return `HD (${width}×${height})`;
    if (width && height) return `${width}×${height}`;
    return "";
  }

  function renderPlayerBadges(movie, resolutionLabel) {
    playerBadges.innerHTML = `
      <span class="pill pill-accent">${escapeHtml(resolutionLabel || movie.quality || "Full HD")}</span>
      <span class="pill">${escapeHtml(movie.categoryLabel || CATEGORY_LABELS[movie.category] || "")}</span>
      <span class="pill">★ ${Number(movie.rating || 8.5).toFixed(1)}</span>
    `;
  }

  function openPlayer(id) {
    const movie = movies.find((m) => m.id === id);
    if (!movie) return;

    const upPct = typeof movie.uploadPercent === "number" ? movie.uploadPercent : 100;
    const compPct = typeof movie.completionPercent === "number" ? movie.completionPercent : 100;
    if (upPct < 100 || compPct < 100) {
      showToast(`⏳ រឿងនេះបាន ${Math.min(upPct, compPct)}% — លុះត្រាតែគ្រប់ 100% ទើបអាចចូលមើលបាន!`);
      return;
    }

    if (movie.vip && !isVipActive()) {
      openVipModal(movie);
      return;
    }

    activeMovieId = id;
    playerOrientationMode = "auto";
    videoIsCover = false;
    detectedVideoOrientation = "landscape";

    playerTitle.textContent = movie.title;
    playerMeta.textContent = `${movie.englishTitle ? movie.englishTitle + " • " : ""}${movie.year || ""} • ${movie.duration || ""}`;
    playerDesc.textContent = movie.description || "គ្មានការពិពណ៌នាបន្ថែម។";
    renderPlayerBadges(movie, "");
    updatePlayerFavButton(id);

    const parsed = parseVideoEmbed(movie.videoUrl);
    videoStage.innerHTML = "";

    if (parsed.type === "iframe") {
      detectedVideoOrientation = parsed.isVertical ? "portrait" : "landscape";
      const iframe = document.createElement("iframe");
      iframe.src = parsed.src;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
      iframe.allowFullscreen = true;
      videoStage.appendChild(iframe);
      applyPlayerLayout();
    } else if (parsed.type === "video") {
      const video = document.createElement("video");
      video.src = parsed.src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
      video.setAttribute("controlsList", "nodownload");
      video.poster = movie.backdrop || movie.poster || "";
      video.addEventListener("loadedmetadata", () => {
        if (video.videoHeight && video.videoWidth) {
          detectedVideoOrientation = video.videoHeight > video.videoWidth ? "portrait" : "landscape";
          applyPlayerLayout();
          const resLabel = formatResolutionQuality(video.videoWidth, video.videoHeight);
          if (resLabel) renderPlayerBadges(movie, resLabel);
        }
        if (isFinite(video.duration) && video.duration > 0) {
          const actual = formatDurationKhmer(video.duration);
          if (actual && actual !== movie.duration) {
            movie.duration = actual;
            saveMovies();
            playerMeta.textContent = `${movie.englishTitle ? movie.englishTitle + " • " : ""}${movie.year || ""} • ${movie.duration}`;
            renderHero();
            renderGrid();
          }
        }
      });
      videoStage.appendChild(video);
      applyPlayerLayout();
    } else {
      videoStage.innerHTML = `<div class="video-placeholder">មិនទាន់មានតំណវីដេអូសម្រាប់រឿងនេះនៅឡើយទេ។</div>`;
      applyPlayerLayout();
    }

    playerModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closePlayer() {
    playerModal.classList.add("hidden");
    videoStage.innerHTML = "";
    activeMovieId = null;
    document.body.style.overflow = "";
  }

  function setUploadProgress(percent, label, isDone) {
    const pct = Math.min(100, Math.max(0, Math.round(percent)));
    uploadProgressBox.classList.remove("hidden");
    uploadProgressBox.classList.toggle("is-done", !!isDone);
    uploadProgressLabel.textContent = label;
    uploadProgressPercent.textContent = `${pct}%`;
    uploadProgressFill.style.width = `${pct}%`;
    const submitBtn = addMovieForm.querySelector('button[type="submit"]');
    if (submitBtn && submitBtn.disabled) {
      submitBtn.textContent = isDone ? "✓ ពេញ 100%!" : `⏳ កំពុង Upload ${pct}%...`;
    }
    try {
      uploadProgressBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (_) {}
  }

  function resetSubmitBtn() {
    const submitBtn = addMovieForm.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "✓ រក្សាទុក និងដាក់លើ Website";
    }
  }

  function openAddModal() {
    if (!canManageMovies()) {
      showToast("🔒 មុខងារ Upload រឿងថ្មីអនុញ្ញាតតែម៉ាស៊ីនមេ ឬ Admin ប៉ុណ្ណោះ!");
      return;
    }
    addMovieForm.reset();
    document.getElementById("inputYear").value = new Date().getFullYear();
    document.getElementById("inputRating").value = "8.5";
    inputDuration.value = "";
    durationStatus.textContent = "";
    autoCapturedPoster = "";
    autoPosterPreview.classList.add("hidden");
    autoPosterImg.removeAttribute("src");
    uploadProgressBox.classList.add("hidden");
    uploadProgressBox.classList.remove("is-done");
    uploadProgressFill.style.width = "0%";
    const videoFileGroup = inputVideoFile.closest(".form-group");
    if (videoFileGroup) {
      videoFileGroup.classList.toggle("hidden", isNetlifyDb);
    }
    addMovieModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function formatDurationKhmer(seconds) {
    if (!isFinite(seconds) || seconds <= 0) return "";
    const totalSeconds = Math.round(seconds);
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (hours > 0) {
      const roundedMins = secs >= 30 ? mins + 1 : mins;
      if (roundedMins === 60) return `${hours + 1} ម៉ោង`;
      return roundedMins > 0 ? `${hours} ម៉ោង ${roundedMins} នាទី` : `${hours} ម៉ោង`;
    }
    if (mins > 0) {
      if (mins >= 10) {
        const roundedMins = secs >= 30 ? mins + 1 : mins;
        return `${roundedMins} នាទី`;
      }
      return secs > 0 ? `${mins} នាទី ${secs} វិនាទី` : `${mins} នាទី`;
    }
    return `${secs} វិនាទី`;
  }

  function inspectVideoSource(src, isObjectUrl) {
    return new Promise((resolve) => {
      const probe = document.createElement("video");
      probe.preload = "auto";
      probe.muted = true;
      probe.playsInline = true;
      if (!isObjectUrl) probe.crossOrigin = "anonymous";

      let settled = false;
      const result = { duration: null, width: 0, height: 0, thumbnail: "" };

      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        probe.pause();
        probe.removeAttribute("src");
        probe.load();
        if (isObjectUrl) URL.revokeObjectURL(src);
        resolve(result);
      };

      const timeout = setTimeout(finish, 9000);

      probe.onloadedmetadata = () => {
        if (isFinite(probe.duration) && probe.duration > 0) {
          result.duration = probe.duration;
        }
        result.width = probe.videoWidth || 0;
        result.height = probe.videoHeight || 0;

        // Seek to ~1.5s (or 15% of short videos) to capture a real frame
        const seekTime = result.duration ? Math.min(2, Math.max(0.2, result.duration * 0.15)) : 0.5;
        try {
          probe.currentTime = seekTime;
        } catch (_) {
          finish();
        }
      };

      probe.onseeked = () => {
        try {
          if (probe.videoWidth && probe.videoHeight) {
            const maxW = 640;
            const scale = Math.min(1, maxW / probe.videoWidth);
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(probe.videoWidth * scale));
            canvas.height = Math.max(1, Math.round(probe.videoHeight * scale));
            const ctx = canvas.getContext("2d");
            ctx.drawImage(probe, 0, 0, canvas.width, canvas.height);
            result.thumbnail = canvas.toDataURL("image/jpeg", 0.84);
          }
        } catch (_) {
          // Cross-origin video without CORS headers cannot be drawn to canvas
        }
        finish();
      };

      probe.onerror = finish;
      probe.src = src;
    });
  }

  function showAutoPoster(url, noteText) {
    if (!url) {
      autoCapturedPoster = "";
      autoPosterPreview.classList.add("hidden");
      return;
    }
    autoCapturedPoster = url;
    autoPosterImg.src = url;
    if (noteText) autoPosterNote.textContent = noteText;
    autoPosterPreview.classList.remove("hidden");
  }

  function detectQualityChoice(width, height) {
    const maxDim = Math.max(width || 0, height || 0);
    if (maxDim >= 3840) return "4K UHD";
    if (maxDim >= 1920) return "Full HD";
    if (maxDim >= 1280) return "HD";
    return null;
  }

  inputVideoFile.addEventListener("change", async () => {
    const file = inputVideoFile.files[0];
    if (!file) {
      durationStatus.textContent = "";
      showAutoPoster("");
      return;
    }

    // Auto-fill title from filename if title input is empty
    const titleInput = document.getElementById("inputTitle");
    if (!titleInput.value.trim()) {
      titleInput.value = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ").trim();
    }

    durationStatus.textContent = "កំពុងអានរយៈពេលពិត និងចាប់យករូបភាពពីវីដេអូ...";
    setUploadProgress(20, "កំពុងអានឯកសារវីដេអូ...", false);
    const tempUrl = URL.createObjectURL(file);
    setUploadProgress(55, "កំពុងចាប់យករូបភាព Poster និងរយៈពេលពិត...", false);
    const info = await inspectVideoSource(tempUrl, true);
    setUploadProgress(100, "✓ រួចរាល់ 100% — ចុច «រក្សាទុក និងដាក់លើ Website» ដើម្បីបង្ហោះ!", true);

    if (info.duration) {
      const formatted = formatDurationKhmer(info.duration);
      inputDuration.value = formatted;
      durationStatus.textContent = `✓ ចាប់យករយៈពេលពិតរួចរាល់៖ ${formatted}`;
    } else {
      durationStatus.textContent = "មិនអាចអានរយៈពេលស្វ័យប្រវត្តិពីឯកសារនេះបានទេ សូមបញ្ចូលដោយដៃ។";
    }

    const detectedQuality = detectQualityChoice(info.width, info.height);
    if (detectedQuality) {
      document.getElementById("inputQuality").value = detectedQuality;
    }

    if (info.thumbnail) {
      showAutoPoster(
        info.thumbnail,
        `រូបភាពចាប់យកផ្ទាល់ពីវីដេអូ (${info.width}×${info.height}) — នឹងបង្ហាញលើកាតរឿងភ្លាមៗ!`
      );
    }
  });

  inputVideoUrl.addEventListener("change", async () => {
    const url = inputVideoUrl.value.trim();
    if (!url) return;

    const ytMatch = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    if (ytMatch) {
      const ytThumb = `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`;
      showAutoPoster(ytThumb, "បានចាប់យករូបភាព Thumbnail ពី YouTube ដោយស្វ័យប្រវត្តិ!");
      durationStatus.textContent = "ចំណាំ៖ សម្រាប់តំណ YouTube សូមវាយបញ្ចូលរយៈពេលដោយដៃ។";
      return;
    }

    const parsed = parseVideoEmbed(url);
    if (parsed.type === "iframe") {
      durationStatus.textContent = "ចំណាំ៖ សម្រាប់តំណនេះ សូមវាយបញ្ចូលរយៈពេលដោយដៃ។";
      return;
    }

    durationStatus.textContent = "កំពុងអានរយៈពេលពិត និងចាប់យករូបភាពពីវីដេអូ...";
    const info = await inspectVideoSource(url, false);
    if (info.duration) {
      const formatted = formatDurationKhmer(info.duration);
      inputDuration.value = formatted;
      durationStatus.textContent = `✓ ចាប់យករយៈពេលពិតរួចរាល់៖ ${formatted}`;
    } else {
      durationStatus.textContent = "មិនអាចអានរយៈពេលស្វ័យប្រវត្តិពីតំណនេះបានទេ សូមបញ្ចូលដោយដៃ។";
    }

    const detectedQuality = detectQualityChoice(info.width, info.height);
    if (detectedQuality) {
      document.getElementById("inputQuality").value = detectedQuality;
    }

    if (info.thumbnail) {
      showAutoPoster(info.thumbnail, "បានចាប់យករូបភាពពីវីដេអូដោយស្វ័យប្រវត្តិ!");
    }
  });

  function closeAddModal() {
    addMovieModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function compressImageFile(file, maxWidth = 600) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const scale = Math.min(1, maxWidth / (img.width || maxWidth));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  // Event Listeners
  categoryPills.addEventListener("click", (e) => {
    const btn = e.target.closest(".cat-pill");
    if (!btn) return;
    currentCategory = btn.dataset.category;
    onlyFavorites = false;
    categoryPills.querySelectorAll(".cat-pill").forEach((el) => el.classList.remove("active"));
    btn.classList.add("active");
    renderGrid();
  });

  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    clearSearchBtn.classList.toggle("hidden", !searchQuery);
    renderGrid();
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    searchQuery = "";
    clearSearchBtn.classList.add("hidden");
    renderGrid();
  });

  sortSelect.addEventListener("change", () => {
    sortBy = sortSelect.value;
    renderGrid();
  });

  favoritesFilterBtn.addEventListener("click", () => {
    onlyFavorites = !onlyFavorites;
    renderGrid();
  });

  brandHome.addEventListener("click", (e) => {
    e.preventDefault();
    currentCategory = "all";
    onlyFavorites = false;
    searchInput.value = "";
    searchQuery = "";
    clearSearchBtn.classList.add("hidden");
    categoryPills.querySelectorAll(".cat-pill").forEach((el) => {
      el.classList.toggle("active", el.dataset.category === "all");
    });
    renderGrid();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  emptyResetBtn.addEventListener("click", () => brandHome.click());

  // Player modal controls
  closePlayerBtn.addEventListener("click", closePlayer);
  playerModal.addEventListener("click", (e) => {
    if (e.target === playerModal) closePlayer();
  });

  [modeAutoBtn, modeLandscapeBtn, modePortraitBtn].forEach((btn) => {
    btn.addEventListener("click", () => {
      playerOrientationMode = btn.dataset.mode;
      applyPlayerLayout();
    });
  });

  toggleFitBtn.addEventListener("click", () => {
    videoIsCover = !videoIsCover;
    applyPlayerLayout();
  });

  fullscreenBtn.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (videoStage.requestFullscreen) {
        await videoStage.requestFullscreen();
      }
    } catch (_) {
      const vid = videoStage.querySelector("video");
      if (vid && vid.webkitEnterFullscreen) vid.webkitEnterFullscreen();
    }
  });

  playerFavBtn.addEventListener("click", () => {
    if (activeMovieId) toggleFavorite(activeMovieId);
  });

  playerDeleteBtn.addEventListener("click", async () => {
    if (!canManageMovies()) {
      showToast("🔒 មុខងារលុបរឿងអនុញ្ញាតតែម៉ាស៊ីនមេ ឬ Admin ប៉ុណ្ណោះ!");
      return;
    }
    if (!activeMovieId) return;
    const movie = movies.find((m) => m.id === activeMovieId);
    if (!movie) return;
    if (!confirm(`តើអ្នកពិតជាចង់លុបរឿង "${movie.title}" មែនទេ?`)) return;

    if (serverAvailable) {
      try {
        const delUrl = isNetlifyDb
          ? `/api/movies?id=${encodeURIComponent(activeMovieId)}`
          : `/api/movies/${encodeURIComponent(activeMovieId)}`;
        await fetch(delUrl, {
          method: "DELETE",
          headers: isNetlifyDb ? { "X-Admin-Pin": ADMIN_PIN } : {}
        });
      } catch (_) { }
    }

    movies = movies.filter((m) => m.id !== activeMovieId);
    favorites.delete(activeMovieId);
    saveMovies();
    saveFavorites();
    closePlayer();
    renderHero();
    renderGrid();
    showToast(`បានលុបរឿង "${movie.title}" រួចរាល់`);
  });

  // Add movie modal controls
  openAddMovieBtn.addEventListener("click", openAddModal);
  if (quickUploadBtn) quickUploadBtn.addEventListener("click", openAddModal);
  if (copyPhoneLinkBtn) {
    copyPhoneLinkBtn.addEventListener("click", () => {
      if (serverPublicUrl) {
        copyText(serverPublicUrl, "បាន Copy Link សម្រាប់ទូរស័ព្ទ៖ " + serverPublicUrl);
      }
    });
  }

  if (hostUploadBar && isHostMachine) {
    hostUploadBar.addEventListener("dragover", (e) => {
      e.preventDefault();
      hostUploadBar.classList.add("is-dragover");
    });
    hostUploadBar.addEventListener("dragleave", () => {
      hostUploadBar.classList.remove("is-dragover");
    });
    hostUploadBar.addEventListener("drop", (e) => {
      e.preventDefault();
      hostUploadBar.classList.remove("is-dragover");
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!file || !file.type.startsWith("video/")) {
        showToast("សូមអូសទម្លាក់ឯកសារវីដេអូ (MP4, WebM, MKV)!");
        return;
      }
      openAddModal();
      const dt = new DataTransfer();
      dt.items.add(file);
      inputVideoFile.files = dt.files;
      inputVideoFile.dispatchEvent(new Event("change"));
    });
  }
  closeAddModalBtn.addEventListener("click", closeAddModal);
  cancelAddBtn.addEventListener("click", closeAddModal);
  addMovieModal.addEventListener("click", (e) => {
    if (e.target === addMovieModal) closeAddModal();
  });

  addMovieForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!canManageMovies()) {
      showToast("🔒 មុខងារ Upload រឿងថ្មីអនុញ្ញាតតែម៉ាស៊ីនមេ ឬ Admin ប៉ុណ្ណោះ!");
      return;
    }

    const title = document.getElementById("inputTitle").value.trim();
    const englishTitle = document.getElementById("inputEnglishTitle").value.trim();
    const category = document.getElementById("inputCategory").value;
    const year = parseInt(document.getElementById("inputYear").value, 10) || new Date().getFullYear();
    const quality = document.getElementById("inputQuality").value;
    let duration = inputDuration.value.trim();
    const rating = parseFloat(document.getElementById("inputRating").value) || 8.5;
    const description = document.getElementById("inputDescription").value.trim();
    const featured = document.getElementById("inputFeatured").checked;
    const vip = document.getElementById("inputVipOnly").checked;
    const completionPercent = parseInt(inputCompletion.value, 10) || 100;

    const videoUrlInput = document.getElementById("inputVideoUrl").value.trim();
    const videoFile = document.getElementById("inputVideoFile").files[0];
    const posterUrlInput = document.getElementById("inputPosterUrl").value.trim();
    const posterFile = document.getElementById("inputPosterFile").files[0];

    let videoUrl = videoUrlInput;
    if (videoUrl && !/^https?:\/\//i.test(videoUrl) && !videoUrl.startsWith("/")) {
      videoUrl = "https://" + videoUrl;
    }
    if (isNetlifyDb && !videoUrl) {
      showToast("☁ លើ Netlify 24 ម៉ោង សូមបិទភ្ជាប់តំណ YouTube ឬ Google Drive!");
      return;
    }
    if (!videoUrl && !videoFile) {
      showToast("សូមបញ្ចូលតំណវីដេអូ ឬជ្រើសរើសឯកសារវីដេអូ!");
      return;
    }

    const submitBtn = addMovieForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    setUploadProgress(25, "កំពុងរៀបចំរូបភាព និងទិន្នន័យរឿង...", false);

    let poster = posterUrlInput || autoCapturedPoster || DEFAULT_POSTER;
    if (posterFile) {
      try {
        poster = await compressImageFile(posterFile, 600);
      } catch (_) {
        try {
          poster = await readFileAsDataUrl(posterFile);
        } catch (__) {
          poster = URL.createObjectURL(posterFile);
        }
      }
    }

    if (featured) {
      movies.forEach((m) => (m.featured = false));
    }

    const newMovie = {
      id: "mov-" + Date.now(),
      title,
      englishTitle,
      category,
      categoryLabel: CATEGORY_LABELS[category] || "ភាពយន្ត",
      year,
      duration: duration || "HD",
      rating: Math.min(10, Math.max(1, rating)),
      quality,
      vip,
      featured,
      completionPercent,
      showProgress: true,
      uploadPercent: 30,
      poster,
      backdrop: poster,
      videoUrl: videoUrl || "",
      description: description || "រឿងថ្មីដែលបានដាក់បញ្ចូលលើ www.adminTN.com.kh"
    };

    movies.unshift(newMovie);
    renderHero();
    renderGrid();

    try {
      // If on host machine, make sure server.py is actually running so uploads reach phones!
      if (isHostMachine && !serverAvailable) {
        try {
          const ping = await fetch("/api/movies", { cache: "no-store" });
          if (ping.ok) serverAvailable = true;
        } catch (_) {}
        if (!serverAvailable) {
          throw new Error("⚠ ម៉ាស៊ីនមេ (server.py) មិនទាន់បើកទេ! សូមចុច Double-click លើ START_HOST_SERVER.bat រួច Upload ម្តងទៀត។");
        }
      }

      // Upload actual video file to server so EVERY phone can see & play it!
      if (!videoUrl && videoFile) {
        if (serverAvailable && !isNetlifyDb) {
          videoUrl = await uploadVideoFileToServer(videoFile, (pct) => {
            newMovie.uploadPercent = pct;
            setUploadProgress(pct, `កំពុង Upload វីដេអូ...`, false);
            renderGrid();
          });
        } else {
          videoUrl = URL.createObjectURL(videoFile);
        }
      }

      if (!duration && parseVideoEmbed(videoUrl).type === "video") {
        setUploadProgress(70, "កំពុងពិនិត្យរយៈពេលវីដេអូ...", false);
        const info = await inspectVideoSource(videoUrl, false);
        if (info.duration) {
          newMovie.duration = formatDurationKhmer(info.duration);
        }
        if (!autoCapturedPoster && info.thumbnail && !posterUrlInput && !posterFile) {
          newMovie.poster = info.thumbnail;
          newMovie.backdrop = info.thumbnail;
        }
      }

      newMovie.videoUrl = videoUrl;
      newMovie.uploadPercent = 90;
      setUploadProgress(90, "កំពុងរក្សាទុកចូល Database...", false);
      renderGrid();

      let syncedToCloud = false;
      if (serverAvailable) {
        const payload = { ...newMovie, uploadPercent: 100 };
        const headers = { "Content-Type": "application/json" };
        if (isNetlifyDb) headers["X-Admin-Pin"] = ADMIN_PIN;
        const saveRes = await fetch("/api/movies", {
          method: "POST",
          headers,
          body: JSON.stringify(payload)
        });
        if (!saveRes.ok) {
          let errMsg = "រក្សាទុករឿងមិនបានជោគជ័យ!";
          try {
            const errData = await saveRes.json();
            if (errData && errData.error) errMsg = errData.error;
          } catch (_) {}
          throw new Error(errMsg);
        }
        const savedData = await saveRes.json();
        if (savedData && savedData.movie) {
          Object.assign(newMovie, savedData.movie);
        }
        syncedToCloud = Boolean(isNetlifyDb || (savedData && savedData.netlifySynced));
      }

      newMovie.uploadPercent = 100;
      setUploadProgress(
        100,
        syncedToCloud
          ? "✓ ពេញ 100% — បានបញ្ជូនទៅទូរស័ព្ទភ្ញៀវ (Netlify) រួចរាល់!"
          : "✓ ពេញ 100% (រក្សាទុកលើម៉ាស៊ីនមេ — សូមពិនិត្យអ៊ីនធឺណិតដើម្បី Sync ទៅ Netlify)",
        true
      );
      saveMovies();
      renderHero();
      renderGrid();
      setTimeout(() => {
        resetSubmitBtn();
        closeAddModal();
      }, 900);
      showToast(
        completionPercent >= 100
          ? `✓ Upload រឿង "${title}" ពេញ 100% — គ្រប់ទូរស័ព្ទអាចមើលបានហើយ! 🎬`
          : `⏳ បានរក្សាទុករឿង "${title}" (${completionPercent}%) — មិនទាន់អាចមើលបានរហូតដល់គ្រប់ 100%!`
      );
    } catch (err) {
      resetSubmitBtn();
      movies = movies.filter((m) => m.id !== newMovie.id);
      renderGrid();
      showToast(err && err.message ? err.message : "មានបញ្ហាក្នុងការ Upload វីដេអូ — សូមសាកល្បងម្តងទៀត!");
    }
  });

  // Export & Reset
  exportBtn.addEventListener("click", () => {
    const dataStr = JSON.stringify(movies, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "admintn-movies.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("បានទាញយកឯកសារ admintn-movies.json រួចរាល់");
  });

  resetDataBtn.addEventListener("click", async () => {
    if (!confirm("តើអ្នកចង់ស្ដារបញ្ជីរឿងលំនាំដើមឡើងវិញមែនទេ?")) return;
    if (serverAvailable) {
      try {
        const res = await fetch("/api/reset", { method: "POST" });
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.movies)) {
            movies = data.movies;
          }
        }
      } catch (_) { }
    } else {
      movies = [...(window.DEFAULT_MOVIES || [])];
    }
    saveMovies();
    renderHero();
    renderGrid();
    showToast("បានស្ដារបញ្ជីរឿងលំនាំដើមឡើងវិញ");
  });

  // VIP Modal controls
  openVipBtn.addEventListener("click", () => openVipModal(null));
  closeVipModalBtn.addEventListener("click", closeVipModal);
  vipModal.addEventListener("click", (e) => {
    if (e.target === vipModal) closeVipModal();
  });

  vipPlansEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".vip-select-btn");
    if (!btn) return;
    showVipCheckout(btn.dataset.plan || "2m");
  });

  backToPlansBtn.addEventListener("click", () => {
    vipCheckoutEl.classList.add("hidden");
    vipPlansEl.classList.remove("hidden");
  });

  tabAbaBtn.addEventListener("click", () => setQrBank("aba"));
  tabAcledaBtn.addEventListener("click", () => setQrBank("acleda"));

  if (vipReceiptForm) {
    vipReceiptForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const contact = vipBuyerContact.value.trim();
      const file = vipReceiptFile.files[0];
      if (!contact || !file) {
        showToast("សូមបញ្ចូលលេខទូរស័ព្ទ/ឈ្មោះ និងជ្រើសរូបវិក្កយបត្រ!");
        return;
      }

      submitReceiptBtn.disabled = true;
      submitReceiptBtn.textContent = "⏳ កំពុងផ្ទៀងផ្ទាត់ និងបង្កើតកូដ VIP...";

      try {
        const receiptDataUrl = await compressImageFile(file, 720);
        const plan = VIP_PLANS[selectedVipPlan] || VIP_PLANS["1d"];
        let issuedCode = "";
        let expiresAt = 0;

        if (isNetlifyDb) {
          const res = await fetch("/api/vip-orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              planKey: plan.key,
              bank: selectedBank,
              buyerContact: contact,
              receiptImage: receiptDataUrl
            })
          });
          const data = await res.json();
          if (!res.ok || !data.ok) {
            throw new Error(data.error || "មិនអាចបញ្ជូនវិក្កយបត្របានទេ!");
          }
          issuedCode = data.code;
          expiresAt = data.expiresAt;
        } else {
          const days = plan.days || 1;
          expiresAt = Date.now() + days * 24 * 60 * 60 * 1000;
          const expiryIso = toIsoDateInput(new Date(expiresAt));
          issuedCode = generateSignedVipCode(plan.key, expiryIso);
        }

        // Save active VIP status immediately without closing modal so buyer can see & copy their auto code!
        const status = {
          planKey: plan.key,
          months: plan.months,
          price: plan.price,
          label: plan.label,
          code: issuedCode,
          activatedAt: Date.now(),
          expiresAt
        };
        try {
          localStorage.setItem(VIP_KEY, JSON.stringify(status));
        } catch (_) {}
        markCodeUsed(issuedCode);
        updateVipUI();

        lastBuyerAutoCode = issuedCode;
        const expStr = new Date(expiresAt).toLocaleDateString("km-KH", {
          year: "numeric",
          month: "short",
          day: "numeric"
        });
        buyerAutoCodeText.textContent = issuedCode;
        buyerAutoCodeMeta.textContent = `${plan.label} (${plan.priceText}) • សុពលភាពដល់ថ្ងៃទី ${expStr}`;
        vipReceiptForm.classList.add("hidden");
        buyerAutoCodeBox.classList.remove("hidden");
        showToast(`👑 អបអរសាទរ! បានបើក ${plan.label} ដោយស្វ័យប្រវត្តិ!`);
      } catch (err) {
        showToast(err && err.message ? err.message : "មានបញ្ហាក្នុងការបញ្ជូនវិក្កយបត្រ!");
      } finally {
        submitReceiptBtn.disabled = false;
        submitReceiptBtn.textContent = "⚡ ខ្ញុំបានបង់ប្រាក់ហើយ — បើក VIP អូតូភ្លាមៗ";
      }
    });
  }

  if (copyBuyerCodeBtn) {
    copyBuyerCodeBtn.addEventListener("click", () => {
      if (lastBuyerAutoCode) copyText(lastBuyerAutoCode, "បាន Copy កូដ VIP រួចរាល់!");
    });
  }

  if (startWatchingVipBtn) {
    startWatchingVipBtn.addEventListener("click", () => {
      closeVipModal();
      if (pendingVipMovieId) {
        const targetId = pendingVipMovieId;
        pendingVipMovieId = null;
        openPlayer(targetId);
      }
    });
  }

  if (refreshOrdersBtn) {
    refreshOrdersBtn.addEventListener("click", loadAdminOrders);
  }

  redeemVipCodeBtn.addEventListener("click", async () => {
    const raw = vipCodeInput.value.trim();
    if (!raw) {
      showToast("សូមបញ្ចូលកូដ VIP ដែលទទួលបានពី Admin!");
      return;
    }
    if (isNetlifyDb) {
      try {
        const res = await fetch("/api/vip-codes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "redeem", code: raw })
        });
        const data = await res.json();
        if (data && data.ok) {
          activateVipWithExpiry(data.months, data.expiresAt, data.code);
          return;
        }
        if (data && !data.notFoundInDb && data.error) {
          showToast(data.error);
          return;
        }
      } catch (_) { }
    }
    const verified = verifySignedVipCode(raw);
    if (!verified.ok) {
      showToast(verified.error);
      return;
    }
    activateVipWithExpiry(verified.planKey, verified.expiresAt, verified.code);
  });

  cancelVipDemoBtn.addEventListener("click", clearVipStatus);

  // Admin Modal controls
  openAdminBtn.addEventListener("click", openAdminModal);
  closeAdminModalBtn.addEventListener("click", closeAdminModal);
  adminModal.addEventListener("click", (e) => {
    if (e.target === adminModal) closeAdminModal();
  });

  adminPinForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (adminPinInput.value.trim() !== ADMIN_PIN) {
      showToast("លេខកូដ PIN Admin មិនត្រឹមត្រូវទេ!");
      return;
    }
    adminUnlocked = true;
    updateHostControlsVisibility();
    adminPinForm.classList.add("hidden");
    adminPanelBody.classList.remove("hidden");
    syncAdminDatesAndAutoCode(false);
    renderAdminHistory();
    loadAdminOrders();
    showToast("🔓 ចូលផ្ទាំង Admin ជោគជ័យ — កូដ VIP លោតអូតូរួចរាល់!");
  });

  adminQuickPlans.addEventListener("click", (e) => {
    const btn = e.target.closest(".admin-plan-pill");
    if (!btn) return;
    adminSelectedPlan = btn.dataset.plan || "2m";
    syncAdminDatesAndAutoCode(false);
  });

  adminStartDate.addEventListener("change", () => syncAdminDatesAndAutoCode(false));
  adminExpiryDate.addEventListener("change", () => syncAdminDatesAndAutoCode(true));

  generateCodeBtn.addEventListener("click", () => {
    syncAdminDatesAndAutoCode(true);
    showToast("🔄 បានបង្កើតកូដ VIP ថ្មីរួចរាល់!");
  });

  copyCodeOnlyBtn.addEventListener("click", () => {
    if (!lastGeneratedEntry) return;
    saveCurrentCodeToHistory();
    copyText(lastGeneratedEntry.code, "បាន Copy កូដ VIP រួចរាល់!");
  });

  copyFullMsgBtn.addEventListener("click", () => {
    if (!lastGeneratedEntry) return;
    saveCurrentCodeToHistory();
    const e = lastGeneratedEntry;
    const priceLabel = e.priceText || `$${e.price}`;
    const msg = `👑 អរគុណសម្រាប់ការទិញ ${e.label} (${priceLabel}) លើ www.adminTN.com.kh!\n🔑 កូដ VIP របស់អ្នក៖ ${e.code}\n📅 សុពលភាព៖ ${e.startDisplay} ដល់ ${e.expiryDisplay}\n👉 ចូល Website ចុច «ទិញ VIP» រួចវាយកូដនេះដើម្បីបើកមើលរឿងភ្លាមៗ!`;
    copyText(msg, "បាន Copy សារផ្ញើជូនភ្ញៀវរួចរាល់! 📨");
  });

  clearAdminHistoryBtn.addEventListener("click", () => {
    if (!confirm("តើអ្នកចង់សម្អាតប្រវត្តិកូដទាំងអស់មែនទេ?")) return;
    saveAdminHistory([]);
    renderAdminHistory();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!playerModal.classList.contains("hidden")) closePlayer();
      if (!addMovieModal.classList.contains("hidden")) closeAddModal();
      if (!vipModal.classList.contains("hidden")) closeVipModal();
      if (!adminModal.classList.contains("hidden")) closeAdminModal();
    }
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  // PWA Service Worker & Install App Prompt
  let deferredInstallPrompt = null;
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    navigator.serviceWorker.register("./sw.js").catch(() => { });
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installAppBtn) installAppBtn.classList.remove("hidden");
  });

  if (installAppBtn) {
    installAppBtn.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice && choice.outcome === "accepted") {
        showToast("កំពុងដំឡើង App AdminTN លើទូរស័ព្ទ! 📲");
      }
      deferredInstallPrompt = null;
      installAppBtn.classList.add("hidden");
    });
  }

  window.addEventListener("appinstalled", () => {
    if (installAppBtn) installAppBtn.classList.add("hidden");
    showToast("បានដំឡើង App AdminTN រួចរាល់! 🎉");
  });

  // Initial render
  updateVipUI();
  renderHero();
  renderGrid();
  fetchMoviesFromServer();
  verifyVipNotRevoked();
})();
