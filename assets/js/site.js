(function () {
  "use strict";
  const D = window.ASAB_DATA;
  const R = window.ASAB_RENDER;
  if (!D || !R) return;

  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get("lang");
  let lang = urlLang === "en" || urlLang === "ar" ? urlLang : (localStorage.getItem("asab-lang") || "ar");
  if (lang !== "en" && lang !== "ar") lang = "ar";
  let theme = localStorage.getItem("asab-theme") || "dark";
  if (theme !== "dark" && theme !== "light") theme = "dark";

  const body = document.body;
  const page = body.dataset.page || "home";
  const flowState = { idx: 0 };
  const catState = {
    q: "", cat: "all", status: "all", sort: "default", limit: 12,
    catParam: params.get("cat"),
  };
  if (catState.catParam !== null && /^\d+$/.test(catState.catParam) && Number(catState.catParam) >= 0 && Number(catState.catParam) < 8) {
    catState.cat = Number(catState.catParam);
  }
  let lastModalTrigger = null;

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", theme);
    document.querySelectorAll(".js-theme-toggle").forEach(function (b) {
      b.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
      const lbl = theme === "light" ? (lang === "ar" ? "تفعيل الوضع الداكن" : "Switch to dark theme") : (lang === "ar" ? "تفعيل الوضع الفاتح" : "Switch to light theme");
      b.setAttribute("aria-label", lbl);
      const icon = b.querySelector("[data-theme-icon]");
      if (icon) icon.textContent = theme === "light" ? "☾" : "☀";
    });
  }

  function renderSlots() {
    document.querySelectorAll("[data-render]").forEach(function (el) {
      const kind = el.dataset.render;
      if (kind === "statusLegend") el.innerHTML = R.statusLegend(D, lang);
      else if (kind === "platformCard") el.innerHTML = R.platformCard(D, lang);
      else if (kind === "priorityCards") el.innerHTML = R.priorityCards(D, lang);
      else if (kind === "services") {
        const idx = el.dataset.idx ? el.dataset.idx.split(",").map(Number) : null;
        el.innerHTML = R.servicesGrid(D, lang, idx);
      }
      else if (kind === "agents") el.innerHTML = R.agentsGrid(D, lang);
      else if (kind === "sectors") el.innerHTML = R.sectorsGrid(D, lang);
      else if (kind === "process") el.innerHTML = R.processSteps(D, lang);
      else if (kind === "layers") el.innerHTML = R.layersGrid(D, lang);
      else if (kind === "security") el.innerHTML = R.securityGrid(D, lang);
      else if (kind === "tech") el.innerHTML = R.techGroups(D, lang);
      else if (kind === "packages") el.innerHTML = R.packagesGrid(D, lang, el.dataset.limit ? Number(el.dataset.limit) : 0);
      else if (kind === "faqs") el.innerHTML = R.faqsHTML(D, lang, el.dataset.limit ? Number(el.dataset.limit) : 0);
      else if (kind === "related") el.innerHTML = R.relatedLinks(D, lang, (el.dataset.ids || "").split(",").filter(Boolean));
      else if (kind === "flowSection") {
        el.innerHTML = '<div class="flow-tabs" role="tablist" aria-label="' + (lang === "ar" ? "سيناريوهات سير العمل" : "Workflow scenarios") + '">' + R.flowTabs(D, lang, flowState.idx) + "</div>" + R.flowPanel(D, lang, flowState.idx);
      }
    });
  }

  function normalize(s) {
    return String(s || "").toLowerCase()
      .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
      .replace(/[\u064B-\u065F]/g, "");
  }

  function filteredProducts() {
    const q = normalize(catState.q.trim());
    let list = D.products.filter(function (p) {
      if (catState.cat !== "all" && p.cat_index !== Number(catState.cat)) return false;
      if (catState.status !== "all" && p.status !== catState.status) return false;
      if (!q) return true;
      const hay = normalize([p.id, p.title, p.name_en, p.value, p.desc_en, p.category, p.cat_en, p.readiness, p.readiness_en].join(" "));
      return hay.indexOf(q) !== -1;
    });
    if (catState.sort === "priceAsc") list.sort(function (a, b) { return (a.price_min || 1e9) - (b.price_min || 1e9); });
    else if (catState.sort === "priceDesc") list.sort(function (a, b) { return b.price_min - a.price_min; });
    else if (catState.sort === "nameAsc") list.sort(function (a, b) { return (lang === "ar" ? a.title : a.name_en).localeCompare(lang === "ar" ? b.title : b.name_en, lang); });
    return list;
  }

  function renderCatalog() {
    const grid = document.getElementById("catalogGrid");
    if (!grid) return;
    const ar = lang === "ar";
    const list = filteredProducts();
    const shown = list.slice(0, catState.limit);
    const countEl = document.getElementById("resultsCount");
    const moreBtn = document.getElementById("showMoreBtn");
    const resetBtn = document.getElementById("resetFiltersBtn");
    const chipsWrap = document.getElementById("categoryChips");

    if (chipsWrap) {
      chipsWrap.querySelectorAll("[data-cat]").forEach(function (btn) {
        const val = btn.dataset.cat === "all" ? "all" : Number(btn.dataset.cat);
        const active = val === catState.cat;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }
    if (countEl) {
      countEl.textContent = catState.status === "verified"
        ? (ar ? "المنتج العامل المُتحقق منه هو منصة إدارة العقارات المعروضة أعلاه الكتالوج." : "The verified working product is the real estate platform shown above the catalog.")
        : (ar ? "عرض " + shown.length + " من أصل " + list.length + " عنصر مطابق" : "Showing " + shown.length + " of " + list.length + " matching items");
    }
    if (catState.status === "verified") {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><h3>' + (ar ? "المنصة العقارية هي المنتج العامل المُتحقق منه" : "The real estate platform is our verified working product") + '</h3><p>' + (ar ? "عناصر الكتالوج الأربعة والأربعون نطاقات خدمات وحلول وليست كلها منتجات نهائية جاهزة. يمكنك فتح المنصة الفعلية أو تغيير فلتر الجاهزية لعرض باقي العناصر." : "The 48 catalog entries are service and solution scopes, not all finished off-the-shelf products. Open the live platform or choose another readiness filter to browse them.") + '</p><div class="hero-actions" style="justify-content:center"><a class="btn btn-primary" href="' + D.realEstateUrl + '" target="_blank" rel="noopener">' + (ar ? "فتح المنصة ↗" : "Open platform ↗") + '</a><button type="button" class="btn btn-outline" data-reset-status>' + (ar ? "عرض جميع العناصر الـ48" : "Show all 48 items") + "</button></div></div>";
      if (moreBtn) moreBtn.style.display = "none";
    } else if (!shown.length) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><h3>' + (ar ? "لا توجد نتائج مطابقة" : "No matching items") + "</h3><p>" + (ar ? "جرّب كلمة بحث أخرى أو أعد ضبط الفلاتر." : "Try another keyword or reset the filters.") + '</p><button type="button" class="btn btn-outline" data-reset-status>' + (ar ? "إعادة ضبط الفلاتر" : "Reset filters") + "</button></div>";
      if (moreBtn) moreBtn.style.display = "none";
    } else {
      grid.innerHTML = R.catalogCards(D, lang, shown);
      if (moreBtn) {
        const remaining = list.length - shown.length;
        moreBtn.style.display = remaining > 0 ? "inline-flex" : "none";
        moreBtn.textContent = ar ? "عرض المزيد (" + remaining + " متبقي)" : "Show more (" + remaining + " remaining)";
      }
    }
    if (resetBtn) {
      const dirty = catState.q || catState.cat !== "all" || catState.status !== "all" || catState.sort !== "default";
      resetBtn.style.display = dirty ? "inline-flex" : "none";
    }
  }

  function renderCategoryChips() {
    const wrap = document.getElementById("categoryChips");
    if (!wrap) return;
    const ar = lang === "ar";
    const allLabel = ar ? "الكل (48)" : "All (48)";
    wrap.innerHTML = '<button type="button" class="chip" data-cat="all" aria-pressed="false">' + allLabel + "</button>" +
      D.categories.map(function (c, i) {
        return '<button type="button" class="chip" data-cat="' + i + '" aria-pressed="false">' + R.esc(ar ? c : D.categoriesEn[i]) + "</button>";
      }).join("");
  }

  function openModal(id, trigger) {
    const p = D.products.find(function (x) { return x.id === id; });
    const backdrop = document.getElementById("productModal");
    const content = document.getElementById("productModalContent");
    if (!p || !backdrop || !content) return;
    lastModalTrigger = trigger || document.activeElement;
    content.innerHTML = R.productModal(D, lang, p);
    content.setAttribute("aria-labelledby", "modalTitle");
    backdrop.classList.add("open");
    body.style.overflow = "hidden";
    const close = content.querySelector("[data-modal-close]");
    if (close) close.focus();
  }
  function closeModal() {
    const backdrop = document.getElementById("productModal");
    if (!backdrop || !backdrop.classList.contains("open")) return;
    backdrop.classList.remove("open");
    body.style.overflow = "";
    if (lastModalTrigger && document.contains(lastModalTrigger)) lastModalTrigger.focus();
  }

  function renderServiceSelect() {
    const sel = document.getElementById("leadService");
    if (!sel) return;
    const ar = lang === "ar";
    const current = sel.value;
    const groups = [
      { label: ar ? "القدرات الأساسية" : "Core capabilities", items: [
        ["real-estate-platform", ar ? "منصة إدارة العقارات والمقاولات" : "Real Estate & Contracting Platform"],
        ["real-estate-ai-agent", ar ? "الوكيل العقاري الذكي (محاكاة/تخصيص)" : "Real Estate AI Agent (simulation/customization)"],
        ["automation", ar ? "أتمتة العمليات التجارية" : "Business Process Automation"],
        ["corporate-assistants", ar ? "المساعدات المؤسسية الذكية" : "Corporate AI Assistants"],
        ["custom-software", ar ? "تطوير البرمجيات المخصصة" : "Custom Software Development"],
        ["integrations", ar ? "البيانات وتكامل الأنظمة" : "Data & System Integrations"],
      ] },
      { label: ar ? "الباقات الاسترشادية" : "Indicative packages", items: D.packages.map(function (p) { return [p.code, (ar ? p.name : p.name_en) + " (" + p.code + ")"]; }) },
      { label: ar ? "عناصر الكتالوج (48)" : "Catalog items (48)", items: D.products.map(function (p) { return [p.id, p.id + " — " + (ar ? p.title : p.name_en)]; }) },
    ];
    sel.innerHTML = '<option value="general">' + (ar ? "استشارة عامة / تحديد الاحتياج" : "General consultation / scoping") + "</option>" +
      groups.map(function (g) {
        return '<optgroup label="' + R.esc(g.label) + '">' + g.items.map(function (it) { return '<option value="' + R.esc(it[0]) + '">' + R.esc(it[1]) + "</option>"; }).join("") + "</optgroup>";
      }).join("");
    const want = params.get("product") || params.get("package") || params.get("service");
    if (want && sel.querySelector('option[value="' + CSS.escape(want) + '"]')) sel.value = want;
    else if (current) sel.value = current;
  }

  function leadSummary() {
    const form = document.getElementById("consultForm");
    if (!form) return "";
    const fd = new FormData(form);
    const sel = document.getElementById("leadService");
    const serviceText = sel && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : (fd.get("service") || "");
    const budgetSel = document.getElementById("leadBudget");
    const budgetText = budgetSel && budgetSel.selectedOptions[0] ? budgetSel.selectedOptions[0].textContent : (fd.get("budget") || "—");
    const ar = lang === "ar";
    return ar
      ? "طلب استشارة — عصب سوفت (ASAB SOFT)\nالاسم: " + (fd.get("name") || "") + "\nالجهة / الشركة: " + (fd.get("company") || "—") + "\nوسيلة التواصل المفضلة: " + (fd.get("contact") || "—") + "\nالموضوع أو المنتج: " + serviceText + "\nالنطاق التقريبي للميزانية: " + budgetText + "\n\nوصف الاحتياج:\n" + (fd.get("message") || "") + "\n\n(ملاحظة: تم توليد هذا الملخص محليًا في المتصفح ولم يُرسل تلقائيًا.)"
      : "Consultation Request — ASAB SOFT\nName: " + (fd.get("name") || "") + "\nCompany / Organization: " + (fd.get("company") || "—") + "\nPreferred contact detail: " + (fd.get("contact") || "—") + "\nTopic or product: " + serviceText + "\nIndicative budget band: " + budgetText + "\n\nRequirements:\n" + (fd.get("message") || "") + "\n\n(Note: generated locally in the browser; not transmitted automatically.)";
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) { /* fallback below */ }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function applyLang(nextLang, initial) {
    lang = nextLang === "en" ? "en" : "ar";
    if (!initial) localStorage.setItem("asab-lang", lang);
    const ar = lang === "ar";
    document.documentElement.lang = lang;
    document.documentElement.dir = ar ? "rtl" : "ltr";
    document.querySelectorAll("[data-ar][data-en]").forEach(function (el) {
      const v = ar ? el.dataset.ar : el.dataset.en;
      if (v !== undefined) el.textContent = v;
    });
    document.querySelectorAll("[data-ar-ph][data-en-ph]").forEach(function (el) {
      el.placeholder = ar ? el.dataset.arPh : el.dataset.enPh;
    });
    document.querySelectorAll("[data-ar-label][data-en-label]").forEach(function (el) {
      el.setAttribute("aria-label", ar ? el.dataset.arLabel : el.dataset.enLabel);
    });
    document.querySelectorAll("[data-ar-title][data-en-title]").forEach(function (el) {
      el.title = ar ? el.dataset.arTitle : el.dataset.enTitle;
    });
    if (body.dataset.titleAr) document.title = ar ? body.dataset.titleAr : body.dataset.titleEn;
    const desc = document.querySelector('meta[name="description"]');
    if (desc && body.dataset.descAr) desc.setAttribute("content", ar ? body.dataset.descAr : body.dataset.descEn);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle && body.dataset.titleAr) ogTitle.setAttribute("content", ar ? body.dataset.titleAr : body.dataset.titleEn);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && body.dataset.descAr) ogDesc.setAttribute("content", ar ? body.dataset.descAr : body.dataset.descEn);
    document.querySelectorAll(".js-lang-toggle").forEach(function (b) {
      b.setAttribute("aria-label", ar ? "Switch language to English" : "تغيير اللغة إلى العربية");
      const lbl = b.querySelector("[data-lang-label]");
      if (lbl) lbl.textContent = ar ? "EN" : "عربي";
    });
    applyTheme();
    renderSlots();
    renderCategoryChips();
    renderCatalog();
    renderServiceSelect();
    initAssistantText(true);
    setupMotion(!initial);
  }

  // Live corporate assistant panel (backed by the secure same-origin corporate agent API)
  const ASSISTANT_KB = [
    { keys: ["عقار", "realestate", "property", "منصة", "platform"], ar: "منصة إدارة العقارات والمقاولات هي منتجنا العامل المُتحقق منه ويمكنك فتحها على realestate.asabsoft.ai. أما الوكيل العقاري الذكي فيتوفر كمحاكاة توضيحية ويحتاج تخصيصًا وربطًا ببيانات الوحدات قبل التشغيل الفعلي.", en: "Our Real Estate & Contracting platform is the verified working product at realestate.asabsoft.ai. The real-estate AI agent is available as a demo simulation and requires customization and unit-data integration for production use." },
    { keys: ["واتساب", "whatsapp"], ar: "لا نعلن تكامل واتساب كخدمة مفعّلة بالكامل. يمكن دراسته عبر القنوات الرسمية وواجهات API بعد التحقق من أهلية الرقم وموافقات المزود والرسوم. هذه المحادثة محاكاة محلية داخل متصفحك وليست واتساب.", en: "We do not advertise WhatsApp integration as fully operational. It can be scoped via official APIs after verifying number eligibility, provider approval, and fees. This chat is a local browser simulation, not WhatsApp." },
    { keys: ["سعر", "باقة", "تكلفة", "price", "package", "cost"], ar: "أسعار الكتالوج والباقات الست استرشادية بالريال السعودي وغير ملزمة، ويُحدد السعر النهائي بعد تحليل النطاق. بعض البنود تُسعّر حسب الاتفاق، وتُستبعد الضرائب ورسوم الأطراف الثالثة ما لم يُتفق عليها.", en: "Catalog prices and the six packages are indicative in SAR and non-binding; final pricing follows scope analysis. Some items are priced on request, and taxes and third-party fees are excluded unless agreed." },
    { keys: ["أتمتة", "automation", "ربط", "تكامل", "api"], ar: "نبني أتمتة العمليات وربط الأنظمة عبر REST API وWebhooks وأدوات مثل n8n حسب توثيق أنظمتكم وصلاحياتها. ابدأ من صفحة الأتمتة أو الكتالوج لاختيار نطاق أولي.", en: "We build process automation and system integrations via REST APIs, webhooks, and tools such as n8n based on your APIs and permissions. Start on the Automation page or Catalog to shortlist a scope." },
    { keys: ["جاهز", "حالة", "48", "كتالوج", "catalog", "ready", "status"], ar: "الكتالوج يضم 48 عنصرًا مصنفة بشفافية: 32 حلًا يتطلب تخصيصًا، وعنصرين متاحين للعرض التوضيحي (أصول سابقة تحتاج تخصيصًا أو مراجعة)، و14 خدمة قيد التطوير أو بانتظار تحقق، بينما منصة العقارات وحدها معروضة كمنتج عامل مُتحقق منه.", en: "The 48 catalog entries are transparently classified: 32 custom solutions, 2 demonstration-ready prior assets (needing customization or review), and 14 planned/unverified services. The real estate platform alone is highlighted as a verified working product." },
  ];

  // Live corporate agent bridge (same-origin session + CSRF; no keys in frontend, never falls back to local simulation)
  const AgentBridge = {
    csrf: null,
    sessionPromise: null,
    ensureSession(force) {
      if (this.csrf && !force) return Promise.resolve(this.csrf);
      if (this.sessionPromise && !force) return this.sessionPromise;
      this.sessionPromise = fetch("/corporate-api/api/session", { method: "GET", credentials: "same-origin", headers: { "Accept": "application/json" } })
        .then((r) => { if (!r.ok) throw new Error("session_" + r.status); return r.json(); })
        .then((d) => { if (!d || typeof d.csrf !== "string") throw new Error("csrf_missing"); this.csrf = d.csrf; this.sessionPromise = null; return this.csrf; })
        .catch((e) => { this.sessionPromise = null; throw e; });
      return this.sessionPromise;
    },
    ask(question) {
      const mid = "m-" + (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 28);
      const post = (retry) => this.ensureSession(retry > 0).then((tok) => fetch("/corporate-api/api/chat", {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": tok, "Accept": "application/json" },
        body: JSON.stringify({ message: String(question).slice(0, 1000), message_id: mid, mode: "fast" })
      })).then((res) => {
        if (res.status === 403 && retry === 0) { this.csrf = null; return post(1); }
        if (!res.ok) throw new Error("http_" + res.status);
        return res.json();
      });
      return post(0).then((d) => {
        if (!d || typeof d.reply !== "string" || !d.reply.trim()) throw new Error("empty");
        return d.reply.trim().slice(0, 3500);
      }).catch(() => (lang === "ar"
        ? "تعذّر الاتصال بالمساعد الحي الآن — لم تُرسل رسالتك للخادم بنجاح. أعد المحاولة بعد قليل أو استخدم نموذج التواصل في صفحة تواصل معنا."
        : "The live assistant is temporarily unreachable — your message was not sent. Please retry shortly or use the contact form on the Contact page."));
    }
  };

  function pushMsg(text, who) {
    const box = document.getElementById("chatMessages");
    if (!box) return;
    const div = document.createElement("div");
    div.className = "msg " + who;
    div.textContent = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }
  function assistantPrompts() {
    return lang === "ar"
      ? ["ما المنتج الجاهز لديكم؟", "هل تكامل واتساب مفعّل؟", "كيف تصنّفون الـ48 عنصرًا؟", "ما الأسعار؟"]
      : ["What is your live product?", "Is WhatsApp integration active?", "How are the 48 items classified?", "How does pricing work?"];
  }
  function initAssistantText(reset) {
    const box = document.getElementById("chatMessages");
    const chips = document.getElementById("chatChips");
    if (!box || !chips) return;
    chips.innerHTML = "";
    assistantPrompts().forEach(function (p) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = p;
      b.addEventListener("click", async function () { pushMsg(p, "user"); pushMsg(await AgentBridge.ask(p), "bot"); });
      chips.appendChild(b);
    });
    if (reset) {
      box.innerHTML = "";
      pushMsg(lang === "ar" ? "مرحباً! أنا مساعد عصب سوفت الحي المتصل بخادم الشركة. اسألني عن خدماتنا والحلول والتكاملات، أو اطلب تسجيل متطلباتك أو التحدث مع فريقنا." : "Hello! I am ASAB SOFT's live assistant connected to our server. Ask about our services, solutions and integrations, or ask to register your requirements.", "bot");
    }
  }

  function initHeroCanvas() {
    const canvas = document.getElementById("coreCanvas");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.connection && navigator.connection.saveData);
    const N = lowPower ? 46 : 68;
    let w = 0, h = 0, raf = 0, visible = true, running = false, lastFrame = 0, t = 0;
    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
    const core = [], sats = [], edges = [], pulses = [], ripples = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = golden * i;
      core.push({ x: rad * Math.cos(th), y: y, z: rad * Math.sin(th), ph: (i * 0.37) % 6.28 });
    }
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const dx = core[i].x - core[j].x, dy = core[i].y - core[j].y, dz = core[i].z - core[j].z;
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < 0.56) edges.push([i, j]);
      }
    }
    const planes = [
      { tilt: 0.42, roll: 0.3, speed: 0.32, r: 1.55 },
      { tilt: -0.68, roll: -0.25, speed: -0.24, r: 1.72 },
      { tilt: 1.05, roll: 0.5, speed: 0.2, r: 1.88 },
    ];
    planes.forEach(function (pl, pi) {
      for (let k = 0; k < 8; k++) sats.push({ pl: pl, off: (k / 8) * Math.PI * 2, pi: pi });
    });
    const pc = Math.min(edges.length, lowPower ? 9 : 16);
    for (let i = 0; i < pc; i++) pulses.push({ e: (i * 7) % edges.length, u: (i * 0.19) % 1, sp: 0.45 + (i % 5) * 0.12, violet: i % 2 === 1 });

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, w < 640 ? 1.5 : 1.75);
      w = rect.width; h = rect.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) draw(0.016);
    }

    function project(x, y, z, cx, cy, R0) {
      const fov = 4.4;
      const s = fov / (fov - z);
      return { x: cx + x * R0 * s, y: cy + y * R0 * s, z: z, s: s };
    }

    function draw(dt) {
      if (!w || !h) return;
      t += dt;
      pointer.x += (pointer.tx - pointer.x) * 0.055;
      pointer.y += (pointer.ty - pointer.y) * 0.055;
      const ry = t * 0.22 + pointer.x * 0.85;
      const rx = pointer.y * 0.6 + Math.sin(t * 0.17) * 0.14;
      const cyw = Math.cos(ry), syw = Math.sin(ry), cxr = Math.cos(rx), sxr = Math.sin(rx);
      const cx = w / 2, cy = h / 2, R0 = Math.min(w, h) * 0.235;

      function rot(x, y, z) {
        const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
        const y2 = y * cxr - z1 * sxr, z2 = y * sxr + z1 * cxr;
        return { x: x1, y: y2, z: z2 };
      }

      ctx.clearRect(0, 0, w, h);
      const gcx = cx + pointer.x * 14, gcy = cy + pointer.y * 12;
      const glow = ctx.createRadialGradient(gcx - R0 * 0.25, gcy - R0 * 0.25, R0 * 0.05, gcx, gcy, R0 * 1.35);
      glow.addColorStop(0, "rgba(34,211,238,0.26)");
      glow.addColorStop(0.42, "rgba(139,92,246,0.16)");
      glow.addColorStop(1, "rgba(5,7,13,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(gcx, gcy, R0 * 1.4, 0, Math.PI * 2); ctx.fill();

      const pts = core.map(function (n, i) {
        const breath = 1 + Math.sin(t * 1.3 + n.ph) * 0.028;
        const r = rot(n.x * breath, n.y * breath, n.z * breath);
        const p = project(r.x, r.y, r.z, cx, cy, R0);
        p.raw = r;
        return p;
      });

      const sp = [];
      sats.forEach(function (s, idx) {
        const a = s.off + t * s.pl.speed;
        let x = Math.cos(a) * s.pl.r, y = 0, z = Math.sin(a) * s.pl.r;
        const ct = Math.cos(s.pl.tilt), st = Math.sin(s.pl.tilt);
        const y1 = y * ct - z * st, z1 = y * st + z * ct;
        const cr = Math.cos(s.pl.roll), sr = Math.sin(s.pl.roll);
        const x2 = x * cr - y1 * sr, y2 = x * sr + y1 * cr;
        const r = rot(x2, y2, z1);
        const p = project(r.x, r.y, r.z, cx, cy, R0);
        p.sat = true; p.pi = s.pi;
        sp.push({ idx: idx, p: p });
      });

      // Neural edges
      const light = document.documentElement.getAttribute("data-theme") === "light";
      ctx.lineWidth = 1;
      for (let k = 0; k < edges.length; k++) {
        const e = edges[k], a = pts[e[0]], b = pts[e[1]];
        const depth = Math.max(0, Math.min(1, ((a.z + b.z) * 0.25 + 1.3) / 2.6));
        const alpha = light ? (0.12 + depth * 0.3) : (0.06 + depth * 0.24);
        ctx.strokeStyle = light
          ? (k % 5 === 0 ? "rgba(124,58,237," + alpha.toFixed(3) + ")" : "rgba(8,145,178," + alpha.toFixed(3) + ")")
          : (k % 5 === 0 ? "rgba(139,92,246," + alpha.toFixed(3) + ")" : "rgba(34,211,238," + alpha.toFixed(3) + ")");
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      // Satellite -> core data links
      sp.forEach(function (s, i) {
        if (i % 2) return;
        const target = pts[(i * 5) % pts.length];
        ctx.strokeStyle = light ? "rgba(124,58,237,0.14)" : "rgba(139,92,246,0.1)";
        ctx.beginPath(); ctx.moveTo(s.p.x, s.p.y); ctx.lineTo(target.x, target.y); ctx.stroke();
      });

      // Animated data pulses along neural edges
      pulses.forEach(function (pu) {
        pu.u += dt * pu.sp;
        if (pu.u > 1) { pu.u = 0; pu.e = (pu.e + 11) % edges.length; }
        const e = edges[pu.e];
        if (!e) return;
        const a = pts[e[0]], b = pts[e[1]];
        const px = a.x + (b.x - a.x) * pu.u, py = a.y + (b.y - a.y) * pu.u;
        ctx.fillStyle = pu.violet ? "rgba(167,139,250,0.25)" : "rgba(34,211,238,0.25)";
        ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pu.violet ? "#C4B5FD" : "#67E8F9";
        ctx.beginPath(); ctx.arc(px, py, 1.7, 0, Math.PI * 2); ctx.fill();
      });

      // Depth-sorted nodes
      const all = pts.map(function (p, i) { return { p: p, i: i, sat: false }; })
        .concat(sp.map(function (s) { return { p: s.p, i: s.idx, sat: true }; }))
        .sort(function (a, b) { return a.p.z - b.p.z; });
      all.forEach(function (item) {
        const p = item.p;
        const depth = Math.max(0.15, Math.min(1, (p.z + 2) / 3.6));
        const rad = (item.sat ? 2.3 : 1.9) * p.s * (depth * 0.6 + 0.55);
        ctx.fillStyle = light
          ? (item.sat ? "rgba(124,58,237,0.12)" : "rgba(8,145,178,0.1)")
          : (item.sat ? "rgba(167,139,250,0.2)" : "rgba(34,211,238,0.16)");
        ctx.beginPath(); ctx.arc(p.x, p.y, rad * (light ? 2.1 : 3.1), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = light
          ? (item.sat ? "#7C3AED" : "#0E7490")
          : (item.sat ? "#A78BFA" : (item.i % 7 === 0 ? "#C4B5FD" : "#22D3EE"));
        ctx.globalAlpha = 0.45 + depth * 0.55;
        ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Nucleus highlight
      const nuc = ctx.createRadialGradient(cx - 4, cy - 5, 1, cx, cy, R0 * 0.34);
      nuc.addColorStop(0, "rgba(224,242,254,0.35)");
      nuc.addColorStop(0.5, "rgba(34,211,238,0.12)");
      nuc.addColorStop(1, "rgba(34,211,238,0)");
      ctx.fillStyle = nuc;
      ctx.beginPath(); ctx.arc(cx, cy, R0 * 0.34, 0, Math.PI * 2); ctx.fill();

      // Pointer ripple effects
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.age += dt;
        if (rp.age > 1.2) { ripples.splice(i, 1); continue; }
        const k = rp.age / 1.2;
        ctx.strokeStyle = "rgba(34,211,238," + ((1 - k) * 0.5).toFixed(3) + ")";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, R0 * (0.4 + k * 2.2), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.lineWidth = 1;
    }

    function frame(now) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      if (lowPower && now - lastFrame < 33) return;
      const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0.016;
      lastFrame = now;
      draw(dt);
    }
    function syncLoop() {
      const should = !reduced && visible && !document.hidden;
      if (should && !running) {
        running = true; lastFrame = 0;
        raf = requestAnimationFrame(frame);
      } else if (!should && running) {
        running = false;
        cancelAnimationFrame(raf); raf = 0;
      }
    }

    resize();
    draw(0);
    window.addEventListener("resize", resize, { passive: true });
    const host = canvas.closest(".hero-visual") || canvas;
    host.addEventListener("pointermove", function (e) {
      const r = canvas.getBoundingClientRect();
      pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }, { passive: true });
    host.addEventListener("pointerleave", function () { pointer.tx = 0; pointer.ty = 0; }, { passive: true });
    host.addEventListener("pointerdown", function () {
      if (reduced) return;
      if (ripples.length < 3) ripples.push({ age: 0 });
    }, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; syncLoop(); }).observe(canvas);
    }
    document.addEventListener("visibilitychange", syncLoop);
    window.addEventListener("pagehide", function () { running = false; cancelAnimationFrame(raf); }, { passive: true });
    syncLoop();
  }

  // Motion system: never hides content when JS fails or motion is disabled.
  const motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let revealIO = null;
  function setupMotion(soft) {
    if (motionQuery.matches || !("IntersectionObserver" in window)) {
      document.documentElement.classList.remove("motion-ready");
      return;
    }
    if (revealIO) revealIO.disconnect();
    revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          revealIO.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -7% 0px", threshold: 0.08 });

    const tracked = [];
    document.querySelectorAll(".section-head, .card, .step-card, .spotlight, .notice, .faq-item, .chat-demo, .filters-panel, .cta-band").forEach(function (el) {
      if (el.closest("#catalogGrid")) return;
      let mode = "";
      const grid = el.parentElement;
      if (el.classList.contains("card") && grid && (grid.classList.contains("grid-3") || grid.classList.contains("grid-4"))) {
        const sibs = Array.prototype.slice.call(grid.children);
        const col = sibs.indexOf(el) % 3;
        mode = col === 0 ? "start" : (col === 2 ? "end" : "");
      } else if (el.classList.contains("step-card")) {
        mode = "fade";
      }
      const delay = (function () {
        if (el.classList.contains("step-card")) {
          const sibs = Array.prototype.slice.call(grid.children);
          return Math.min(300, sibs.indexOf(el) * 55);
        }
        if (grid && (grid.classList.contains("grid-3") || grid.classList.contains("grid-4"))) {
          return Math.min(200, (Array.prototype.slice.call(grid.children).indexOf(el) % 3) * 65);
        }
        return 0;
      })();
      el.setAttribute("data-reveal", mode);
      if (delay) el.style.setProperty("--d", delay + "ms");
      tracked.push(el);
    });
    document.querySelectorAll(".steps-grid").forEach(function (el) { tracked.push(el); });
    document.documentElement.classList.add("motion-ready");
    tracked.forEach(function (el) {
      if (soft) { el.classList.add("is-in"); }
      else revealIO.observe(el);
    });
  }

  // Parallax, header state, and interactive card spotlight
  function initMotionExtras() {
    const header = document.querySelector(".site-header");
    const heroVisual = document.getElementById("heroVisual");
    const stage = document.getElementById("coreStage");
    let ticking = false;
    function update() {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;
      if (header) header.classList.toggle("is-scrolled", y > 18);
      if (!motionQuery.matches && heroVisual && stage && window.innerWidth > 980) {
        const r = heroVisual.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          const shift = Math.max(-24, Math.min(24, (r.top + r.height / 2 - window.innerHeight / 2) * -0.055));
          stage.style.transform = "translate3d(0," + shift.toFixed(1) + "px,0)";
        }
      } else if (stage) {
        stage.style.transform = "";
      }
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();

    if (window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      document.addEventListener("pointermove", function (e) {
        const card = e.target && e.target.closest ? e.target.closest(".card") : null;
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
      }, { passive: true });
    }
  }

  function bindEvents() {
    document.querySelectorAll(".js-lang-toggle").forEach(function (b) {
      b.addEventListener("click", function () { applyLang(lang === "ar" ? "en" : "ar", false); });
    });
    document.querySelectorAll(".js-theme-toggle").forEach(function (b) {
      b.addEventListener("click", function () {
        theme = theme === "dark" ? "light" : "dark";
        localStorage.setItem("asab-theme", theme);
        applyTheme();
      });
    });
    const menuBtn = document.getElementById("menuBtn");
    const mobileMenu = document.getElementById("mobileMenu");
    function closeMenu() {
      if (!menuBtn || !mobileMenu) return;
      mobileMenu.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      body.classList.remove("nav-open");
    }
    if (menuBtn && mobileMenu) {
      menuBtn.addEventListener("click", function () {
        const open = !mobileMenu.classList.contains("open");
        mobileMenu.classList.toggle("open", open);
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        body.classList.toggle("nav-open", open);
      });
      mobileMenu.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
      window.addEventListener("resize", function () { if (window.innerWidth > 1180) closeMenu(); }, { passive: true });
    }

    document.addEventListener("click", function (e) {
      const openBtn = e.target.closest("[data-product-open]");
      if (openBtn) { openModal(openBtn.dataset.productOpen, openBtn); return; }
      if (e.target.closest("[data-modal-close]")) { closeModal(); return; }
      const backdrop = document.getElementById("productModal");
      if (backdrop && e.target === backdrop) { closeModal(); return; }
      if (e.target.closest("[data-reset-status]")) {
        catState.q = ""; catState.cat = "all"; catState.status = "all"; catState.sort = "default"; catState.limit = 12;
        const s = document.getElementById("catalogSearch"), st = document.getElementById("statusFilter"), so = document.getElementById("sortSelect");
        if (s) s.value = ""; if (st) st.value = "all"; if (so) so.value = "default";
        renderCatalog();
        return;
      }
      const chip = e.target.closest("[data-cat]");
      if (chip) {
        catState.cat = chip.dataset.cat === "all" ? "all" : Number(chip.dataset.cat);
        catState.limit = 12;
        renderCatalog();
        return;
      }
      const tab = e.target.closest("[data-flow-tab]");
      if (tab) {
        flowState.idx = Number(tab.dataset.flowTab) || 0;
        renderSlots();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (document.getElementById("productModal") && document.getElementById("productModal").classList.contains("open")) closeModal();
        else closeMenu();
      }
      const backdrop = document.getElementById("productModal");
      if (e.key === "Tab" && backdrop && backdrop.classList.contains("open")) {
        const focusables = backdrop.querySelectorAll('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        const first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    const search = document.getElementById("catalogSearch");
    if (search) search.addEventListener("input", function () { catState.q = search.value; catState.limit = 12; renderCatalog(); });
    const statusSel = document.getElementById("statusFilter");
    if (statusSel) statusSel.addEventListener("change", function () { catState.status = statusSel.value; catState.limit = 12; renderCatalog(); });
    const sortSel = document.getElementById("sortSelect");
    if (sortSel) sortSel.addEventListener("change", function () { catState.sort = sortSel.value; renderCatalog(); });
    const moreBtn = document.getElementById("showMoreBtn");
    if (moreBtn) moreBtn.addEventListener("click", function () { catState.limit += 12; renderCatalog(); });
    const resetBtn = document.getElementById("resetFiltersBtn");
    if (resetBtn) resetBtn.addEventListener("click", function () {
      catState.q = ""; catState.cat = "all"; catState.status = "all"; catState.sort = "default"; catState.limit = 12;
      if (search) search.value = ""; if (statusSel) statusSel.value = "all"; if (sortSel) sortSel.value = "default";
      renderCatalog();
    });

    const chatForm = document.getElementById("chatForm");
    if (chatForm) chatForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const inp = document.getElementById("chatInput");
      const val = inp.value.trim();
      if (!val) return;
      pushMsg(val, "user");
      inp.value = ""; inp.disabled = true;
      AgentBridge.ask(val).then(function (reply) { pushMsg(reply, "bot"); }).finally(function () { inp.disabled = false; inp.focus(); });
    });

    const consultForm = document.getElementById("consultForm");
    if (consultForm) {
      consultForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        if (!consultForm.checkValidity()) { consultForm.reportValidity(); return; }
        const text = leadSummary();
        const box = document.getElementById("summaryBox");
        const st = document.getElementById("formStatus");
        if (box) { box.textContent = text; box.classList.add("show"); }
        const ok = await copyText(text);
        if (st) st.textContent = ok
          ? (lang === "ar" ? "تم إنشاء الملخص ونسخه إلى الحافظة — لم تُرسل أي بيانات إلى خادم." : "Summary created and copied to clipboard — no data was sent to any server.")
          : (lang === "ar" ? "تم إنشاء الملخص بالأسفل. استخدم زر النسخ أو التنزيل." : "Summary generated below. Use copy or download.");
      });
      const copyBtn = document.getElementById("copySummaryBtn");
      if (copyBtn) copyBtn.addEventListener("click", async function () {
        const text = leadSummary();
        const box = document.getElementById("summaryBox");
        if (box) { box.textContent = text; box.classList.add("show"); }
        const ok = await copyText(text);
        const st = document.getElementById("formStatus");
        if (st) st.textContent = ok ? (lang === "ar" ? "تم النسخ." : "Copied.") : (lang === "ar" ? "يمكنك تحديد النص ونسخه يدويًا." : "You can select and copy the text manually.");
      });
      const dlBtn = document.getElementById("downloadSummaryBtn");
      if (dlBtn) dlBtn.addEventListener("click", function () {
        const text = leadSummary();
        const blob = new Blob(["﻿" + text], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "asabsoft-consultation-summary.txt";
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      });
    }
  }

  document.querySelectorAll(".js-year").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
  applyLang(lang, true);
  bindEvents();
  initHeroCanvas();
  initMotionExtras();

  const initialProduct = params.get("product");
  if (initialProduct && document.getElementById("productModal") && D.products.some(function (p) { return p.id === initialProduct; })) {
    openModal(initialProduct, null);
  }
})();
