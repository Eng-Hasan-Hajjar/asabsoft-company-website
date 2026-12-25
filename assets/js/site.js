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
  }

  // Local assistant demo (explicitly offline simulation)
  const ASSISTANT_KB = [
    { keys: ["عقار", "realestate", "property", "منصة", "platform"], ar: "منصة إدارة العقارات والمقاولات هي منتجنا العامل المُتحقق منه ويمكنك فتحها على realestate.asabsoft.ai. أما الوكيل العقاري الذكي فيتوفر كمحاكاة توضيحية ويحتاج تخصيصًا وربطًا ببيانات الوحدات قبل التشغيل الفعلي.", en: "Our Real Estate & Contracting platform is the verified working product at realestate.asabsoft.ai. The real-estate AI agent is available as a demo simulation and requires customization and unit-data integration for production use." },
    { keys: ["واتساب", "whatsapp"], ar: "لا نعلن تكامل واتساب كخدمة مفعّلة بالكامل. يمكن دراسته عبر القنوات الرسمية وواجهات API بعد التحقق من أهلية الرقم وموافقات المزود والرسوم. هذه المحادثة محاكاة محلية داخل متصفحك وليست واتساب.", en: "We do not advertise WhatsApp integration as fully operational. It can be scoped via official APIs after verifying number eligibility, provider approval, and fees. This chat is a local browser simulation, not WhatsApp." },
    { keys: ["سعر", "باقة", "تكلفة", "price", "package", "cost"], ar: "أسعار الكتالوج والباقات الست استرشادية بالريال السعودي وغير ملزمة، ويُحدد السعر النهائي بعد تحليل النطاق. بعض البنود تُسعّر حسب الاتفاق، وتُستبعد الضرائب ورسوم الأطراف الثالثة ما لم يُتفق عليها.", en: "Catalog prices and the six packages are indicative in SAR and non-binding; final pricing follows scope analysis. Some items are priced on request, and taxes and third-party fees are excluded unless agreed." },
    { keys: ["أتمتة", "automation", "ربط", "تكامل", "api"], ar: "نبني أتمتة العمليات وربط الأنظمة عبر REST API وWebhooks وأدوات مثل n8n حسب توثيق أنظمتكم وصلاحياتها. ابدأ من صفحة الأتمتة أو الكتالوج لاختيار نطاق أولي.", en: "We build process automation and system integrations via REST APIs, webhooks, and tools such as n8n based on your APIs and permissions. Start on the Automation page or Catalog to shortlist a scope." },
    { keys: ["جاهز", "حالة", "48", "كتالوج", "catalog", "ready", "status"], ar: "الكتالوج يضم 48 عنصرًا مصنفة بشفافية: 32 حلًا يتطلب تخصيصًا، وعنصرين متاحين للعرض التوضيحي (أصول سابقة تحتاج تخصيصًا أو مراجعة)، و14 خدمة قيد التطوير أو بانتظار تحقق، بينما منصة العقارات وحدها معروضة كمنتج عامل مُتحقق منه.", en: "The 48 catalog entries are transparently classified: 32 custom solutions, 2 demonstration-ready prior assets (needing customization or review), and 14 planned/unverified services. The real estate platform alone is highlighted as a verified working product." },
  ];

  function assistantReply(q) {
    const n = normalize(q);
    const hit = ASSISTANT_KB.find(function (item) { return item.keys.some(function (k) { return n.indexOf(normalize(k)) !== -1; }); });
    if (hit) return lang === "ar" ? hit.ar : hit.en;
    return lang === "ar"
      ? "يمكنني شرح منصة العقارات العاملة، حالات جاهزية الكتالوج، حالة تكامل واتساب، الأتمتة، أو الأسعار الاسترشادية. جرّب سؤالًا عن أحد هذه الموضوعات."
      : "I can explain the live real estate platform, catalog readiness statuses, WhatsApp integration status, automation, or indicative pricing. Try asking about one of those topics.";
  }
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
      b.addEventListener("click", function () { pushMsg(p, "user"); pushMsg(assistantReply(p), "bot"); });
      chips.appendChild(b);
    });
    if (reset) {
      box.innerHTML = "";
      pushMsg(lang === "ar" ? "مرحبًا! أنا محاكاة محلية تعمل داخل متصفحك فقط (لا تتصل بنموذج ذكاء اصطناعي أو خادم خارجي). اسألني عن المنصة العقارية، حالات الجاهزية، أو واتساب." : "Hello! I am a local simulation running only in your browser (not connected to any external AI model or server). Ask about our real estate platform, readiness statuses, or WhatsApp.", "bot");
    }
  }

  function initHeroCanvas() {
    const canvas = document.getElementById("coreCanvas");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, visible = true, t = 0;
    const pointer = { x: 0, y: 0 };
    const nodes = [];
    const N = 46;
    for (let i = 0; i < N; i++) {
      const phi = Math.acos(-1 + (2 * i) / N);
      const theta = Math.sqrt(N * Math.PI) * phi;
      nodes.push({ phi: phi, theta: theta, r: 0.62 + (i % 5) * 0.055 });
    }
    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = rect.width; h = rect.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }
    function draw() {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2 + pointer.x * 10, cy = h / 2 + pointer.y * 10;
      const R0 = Math.min(w, h) * 0.36;
      const pts = nodes.map(function (n) {
        const phi = n.phi + t * 0.08;
        const th = n.theta + t * 0.22;
        return {
          x: cx + R0 * n.r * Math.sin(phi) * Math.cos(th),
          y: cy + R0 * n.r * Math.cos(phi) * 0.92,
          z: Math.sin(phi) * Math.sin(th),
        };
      });
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < R0 * 0.52) {
            ctx.strokeStyle = "rgba(34,211,238," + ((1 - d / (R0 * 0.52)) * 0.28).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
          }
        }
      }
      pts.forEach(function (p, i) {
        ctx.fillStyle = i % 4 === 0 ? "#8B5CF6" : "#22D3EE";
        ctx.globalAlpha = 0.5 + (p.z + 1) * 0.24;
        ctx.beginPath(); ctx.arc(p.x, p.y, i % 6 === 0 ? 3.4 : 2.1, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
    function loop() {
      if (!reduced && visible && !document.hidden) { t += 0.016; draw(); }
      raf = requestAnimationFrame(loop);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    canvas.parentElement.addEventListener("pointermove", function (e) {
      const r = canvas.getBoundingClientRect();
      pointer.x = (e.clientX - r.left) / r.width - 0.5;
      pointer.y = (e.clientY - r.top) / r.height - 0.5;
      if (reduced) draw();
    }, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }).observe(canvas);
    }
    if (!reduced) raf = requestAnimationFrame(loop);
    window.addEventListener("pagehide", function () { cancelAnimationFrame(raf); });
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
      pushMsg(val, "user"); pushMsg(assistantReply(val), "bot");
      inp.value = "";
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

  const initialProduct = params.get("product");
  if (initialProduct && document.getElementById("productModal") && D.products.some(function (p) { return p.id === initialProduct; })) {
    openModal(initialProduct, null);
  }
})();
