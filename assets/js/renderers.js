(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ASAB_RENDER = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  const STATUS = {
    verified: { ar: "منتج عامل مُتحقق منه", en: "Verified working product", dAr: "منصة برمجية قائمة وقابلة للمعاينة المباشرة على نطاقها الفعلي.", dEn: "A live software platform available for direct inspection on its production domain." },
    demo: { ar: "متاح للعرض التوضيحي", en: "Available for demonstration", dAr: "يمكن استعراض نموذج أو أصل سابق أو سيناريو تفاعلي، ولا يعني ذلك جاهزية إنتاجية نهائية دون تخصيص ومراجعة.", dEn: "A prototype, prior asset, or interactive scenario can be shown; production readiness still requires review and customization." },
    custom: { ar: "حل يتطلب تخصيصًا", en: "Solution requiring customization", dAr: "خدمة أو حل يُبنى ويُخصص حسب بيانات العميل وأنظمته ونطاقه المتفق عليه، وليس منتجًا جاهزًا قالبًا واحدًا.", dEn: "A service or solution scoped and configured around client data, systems, and agreed requirements — not a one-size-fits-all finished box." },
    planned: { ar: "قيد التطوير / غير مكتمل", en: "Planned or unfinished service", dAr: "خدمة قيد التطوير أو بحاجة إلى تحقق تقني أو تجاري قبل العرض كحل مكتمل. لا تُسوّق كمنتج نهائي.", dEn: "In development or pending technical/commercial verification. Never marketed as a finished product." },
  };
  function statusLabel(lang, st) { return (STATUS[st] || STATUS.custom)[lang]; }
  function badge(st, lang) {
    return '<span class="badge badge-' + esc(st) + '">' + esc(statusLabel(lang, st)) + "</span>";
  }
  function icon(D, ic) {
    const body = (D.icons && (D.icons[ic] || D.icons.box || D.icons.cpu)) || '<circle cx="12" cy="12" r="8"/>';
    return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  }
  function statusLegend(D, lang) {
    return '<div class="grid-4">' + ["verified", "demo", "custom", "planned"].map(function (st) {
      const s = STATUS[st];
      return '<div class="card"><div class="card-top">' + badge(st, lang) + "</div><p style=\"margin-top:14px;margin-bottom:0\">" + esc(lang === "ar" ? s.dAr : s.dEn) + "</p></div>";
    }).join("") + "</div>";
  }
  function platformCard(D, lang) {
    const ar = lang === "ar";
    return '<div class="spotlight" id="realestate-platform"><div>' +
      '<div class="tag-list" style="margin:0 0 12px">' + badge("verified", lang) + "</div>" +
      "<h2>" + esc(ar ? "منصة عصب سوفت لإدارة العقارات والمقاولات" : "ASAB SOFT Real Estate & Contracting Platform") + "</h2>" +
      "<p>" + esc(ar ? "منصة برمجية عاملة ومستقلة تخدم إدارة العقارات والمقاولات، ويمكن فتحها ومعاينتها مباشرة على نطاقها الرسمي. توضح هذه المنصة قدرتنا الفعلية على بناء الأنظمة التشغيلية، بينما تُحدد تخصيصاتها وتكاملاتها الإضافية حسب نطاق كل مشروع." : "An independent, working platform serving real estate and contracting operations, directly accessible on its official domain. It demonstrates our ability to deliver operational systems; custom scopes and integrations are defined per project.") + "</p>" +
      '<div class="hero-actions" style="margin-top:22px">' +
      '<a class="btn btn-primary" href="' + D.realEstateUrl + '" target="_blank" rel="noopener">' + esc(ar ? "زيارة المنصة المباشرة ↗" : "Open live platform ↗") + "</a>" +
      '<a class="btn btn-outline" href="/contact?service=real-estate-platform">' + esc(ar ? "اطلب عرضًا أو تخصيصًا" : "Request a demo or customization") + "</a>" +
      "</div></div><div class=\"spotlight-side\">" +
      "<h3 style=\"margin-top:0\">" + esc(ar ? "حقائق قابلة للتحقق" : "Verifiable facts") + "</h3>" +
      '<ul class="check-list">' +
      "<li>" + esc(ar ? "النطاق الفعلي: realestate.asabsoft.ai (يعمل عبر HTTPS)" : "Production domain: realestate.asabsoft.ai (HTTPS verified)") + "</li>" +
      "<li>" + esc(ar ? "نظام مستقل تمامًا عن هذا الموقع التعريفي الثابت" : "Independent system, separate from this static corporate website") + "</li>" +
      "<li>" + esc(ar ? "العقود والحسابات التجريبية وأذونات المستخدمين تُناقش ضمن نطاق واضح" : "Accounts, demo access, and user permissions are agreed within a clear scope") + "</li>" +
      "<li>" + esc(ar ? "الوكيل العقاري الذكي إضافة تخصيصية قابلة للمحاكاة وليس ادعاءً بأنه مفعّل لدى الجميع" : "Real-estate AI agent is a customizable extension with a demo simulation, not claimed as enabled for everyone") + "</li>" +
      "</ul></div></div>";
  }
  function priorityCards(D, lang) {
    const ar = lang === "ar";
    const items = [
      { ic: "building", st: "verified", ar: "منصة إدارة العقارات", en: "Real Estate Management Platform", dAr: "منصة تشغيلية عاملة لإدارة العقارات والمقاولات متاحة للمعاينة المباشرة.", dEn: "A live operational platform for real estate and contracting management, open for direct inspection.", href: "/software#realestate-platform", ctaAr: "تفاصيل المنصة", ctaEn: "Platform details" },
      { ic: "building", st: "demo", ar: "الوكيل العقاري الذكي", en: "Real Estate AI Agent", dAr: "مساعد للبحث عن الوحدات والاستفسار عن التوفر والأسعار بسيناريو تجريبي تفاعلي، والربط الإنتاجي يتطلب تخصيصًا.", dEn: "An assistant for property search and availability/price inquiries with an interactive demo scenario; production connection requires customization.", href: "/ai-agents#re-agent", ctaAr: "جرّب المحاكاة", ctaEn: "Try simulation" },
      { ic: "zap", st: "custom", ar: "أتمتة العمليات التجارية", en: "Business Process Automation", dAr: "تبسيط سير العمل وربط الخطوات بين الأنظمة والإشعارات والتقارير وفق عمليات شركتك الفعلية.", dEn: "Streamline workflows connecting steps, notifications, and reports across systems to match your actual operations.", href: "/automation", ctaAr: "استكشف الأتمتة", ctaEn: "Explore automation" },
      { ic: "robot", st: "custom", ar: "المساعدات المؤسسية الذكية", en: "Corporate AI Assistants", dAr: "مساعدات معرفة وخدمة عملاء ومبيعات تستند إلى مستنداتك وسياساتك مع تحويل للموظفين وإشراف بشري.", dEn: "Knowledge, customer service, and sales assistants grounded in your documents and policies with staff handoff and human oversight.", href: "/ai-agents", ctaAr: "أنواع الوكلاء", ctaEn: "Explore agents" },
      { ic: "code", st: "custom", ar: "تطوير البرمجيات المخصصة", en: "Custom Software Development", dAr: "تطبيقات ويب وبوابات وأنظمة داخلية ولوحات مؤشرات مصممة حول متطلبات عملك بدل القوالب الجاهزة.", dEn: "Web applications, portals, internal tools, and dashboards designed around your requirements instead of generic templates.", href: "/software", ctaAr: "حلول البرمجيات", ctaEn: "Software solutions" },
      { ic: "db", st: "custom", ar: "البيانات وتكامل الأنظمة", en: "Data & System Integrations", dAr: "ربط الأنظمة عبر REST API وWebhooks وترحيل Excel إلى قواعد بيانات مع ضبط الصلاحيات وجودة البيانات.", dEn: "Connect systems via REST APIs and webhooks, migrate Excel to databases, with permission and data-quality controls.", href: "/automation#integrations", ctaAr: "التكاملات", ctaEn: "Integrations" },
    ];
    return '<div class="grid-3">' + items.map(function (p) {
      return '<article class="card"><div class="card-top"><div class="card-icon">' + icon(D, p.ic) + "</div>" + badge(p.st, lang) + "</div>" +
        "<h3>" + esc(ar ? p.ar : p.en) + "</h3><p>" + esc(ar ? p.dAr : p.dEn) + "</p>" +
        '<a class="card-link" href="' + p.href + '">' + esc(ar ? p.ctaAr : p.ctaEn) + "</a></article>";
    }).join("") + "</div>";
  }
  function servicesGrid(D, lang, indices) {
    const list = indices ? indices.map(function (i) { return D.services[i]; }).filter(Boolean) : D.services;
    return '<div class="grid-3">' + list.map(function (s) {
      return '<article class="card"><div class="card-top"><div class="card-icon">' + icon(D, s.ic) + "</div>" + badge(s.status, lang) + "</div>" +
        "<h3>" + esc(lang === "ar" ? s.ar : s.en) + "</h3><p>" + esc(lang === "ar" ? s.dar : s.den) + "</p>" +
        '<ul class="check-list">' + (lang === "ar" ? s.far : s.fen).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></article>";
    }).join("") + "</div>";
  }
  function agentsGrid(D, lang) {
    return '<div class="grid-3">' + D.agents.map(function (a) {
      const ex = lang === "ar" ? a.ear : a.een;
      return '<article class="card"><div class="card-top"><div class="card-icon">' + icon(D, a.ic) + "</div>" + badge(a.status, lang) + "</div>" +
        "<h3>" + esc(lang === "ar" ? a.ar : a.en) + "</h3><p>" + esc(lang === "ar" ? a.rar : a.ren) + "</p>" +
        '<ul class="check-list">' + (lang === "ar" ? a.tar : a.ten).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
        '<div class="tag-list">' + (lang === "ar" ? a.sar : a.sen).map(function (x) { return '<span class="tag">' + esc(x) + "</span>"; }).join("") + "</div>" +
        '<p class="small" style="margin:8px 0 0">' + esc(lang === "ar" ? "مثال توضيحي: " : "Example scenario: ") + esc(ex) + "</p></article>";
    }).join("") + "</div>";
  }
  const SECTOR_CAT = [3, 2, 3, 6, 5, 1, 6, 0, 2, 1, 2, 7];
  function sectorsGrid(D, lang) {
    return '<div class="grid-3">' + D.sectors.map(function (s, i) {
      return '<article class="card" id="sector-' + i + '"><div class="card-top"><div class="card-icon">' + icon(D, s.ic) + "</div>" + badge("custom", lang) + "</div>" +
        "<h3>" + esc(lang === "ar" ? s.ar : s.en) + "</h3>" +
        "<p class=\"small\" style=\"margin-bottom:6px\"><strong>" + esc(lang === "ar" ? "تحديات شائعة:" : "Common challenges:") + "</strong></p>" +
        '<ul class="check-list">' + (lang === "ar" ? s.par : s.pen).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
        "<p class=\"small\" style=\"margin:12px 0 6px\"><strong>" + esc(lang === "ar" ? "اتجاهات الحل:" : "Solution directions:") + "</strong></p>" +
        '<ul class="check-list">' + (lang === "ar" ? s.sar : s.sen).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
        '<a class="card-link" href="/catalog?cat=' + SECTOR_CAT[i] + '">' + esc(lang === "ar" ? "عناصر الكتالوج ذات الصلة" : "Related catalog items") + "</a></article>";
    }).join("") + "</div>";
  }
  function processSteps(D, lang) {
    return '<div class="steps-grid">' + D.processSteps.map(function (p) {
      return '<div class="step-card"><span class="step-num">' + esc(p.n) + "</span><h3>" + esc(lang === "ar" ? p.ar : p.en) + "</h3><p>" + esc(lang === "ar" ? p.dar : p.den) + "</p></div>";
    }).join("") + "</div>";
  }
  function layersGrid(D, lang) {
    return '<div class="grid-3">' + D.layers.map(function (l) {
      const t = lang === "ar" ? l.ar : l.en;
      return '<article class="card"><div class="card-top"><div class="card-icon">' + icon(D, l.ic) + '</div><span class="product-id">' + esc(l.n) + "</span></div><h3>" + esc(t.t) + "</h3><p>" + esc(t.d) + '</p><div class="tag-list">' + t.items.map(function (x) { return '<span class="tag">' + esc(x) + "</span>"; }).join("") + "</div></article>";
    }).join("") + "</div>";
  }
  function securityGrid(D, lang) {
    return '<div class="grid-3">' + D.securityItems.map(function (s) {
      return '<article class="card"><div class="card-top"><div class="card-icon">' + icon(D, s.ic) + "</div></div><h3>" + esc(lang === "ar" ? s.ar : s.en) + "</h3><p>" + esc(lang === "ar" ? s.dar : s.den) + "</p></article>";
    }).join("") + "</div>";
  }
  function techGroups(D, lang) {
    return '<div class="grid-2">' + D.techGroups.map(function (g) {
      return '<div class="card"><h3 style="margin-top:0">' + esc(lang === "ar" ? g.ar : g.en) + '</h3><div class="tag-list" style="margin-bottom:0">' + g.items.map(function (x) { return '<span class="tag">' + esc(x) + "</span>"; }).join("") + "</div></div>";
    }).join("") + "</div>";
  }
  function priceText(min, max, lang, currency) {
    if (!min || !max) return lang === "ar" ? "حسب الاتفاق" : "On request";
    return currency + " " + Number(min).toLocaleString("en-US") + " – " + Number(max).toLocaleString("en-US");
  }
  function catalogCards(D, lang, list) {
    const ar = lang === "ar";
    return list.map(function (p) {
      return '<article class="card product-card" data-product-card="' + esc(p.id) + '">' +
        '<div class="card-top"><span class="product-id">' + esc(p.id) + "</span>" + badge(p.status, lang) + "</div>" +
        '<h3>' + esc(ar ? p.title : p.name_en) + '</h3><div class="product-cat">' + esc(ar ? p.category : p.cat_en) + "</div>" +
        '<p class="value">' + esc(ar ? p.value : p.desc_en) + "</p>" +
        '<div class="price-box">' + esc(priceText(p.price_min, p.price_max, lang, ar ? "ر.س" : "SAR")) +
        "<small>" + esc(ar ? "نطاق سعر استرشادي غير ملزم" : "Indicative, non-binding price range") + "</small></div>" +
        '<div class="card-actions"><button type="button" class="btn btn-outline btn-sm" data-product-open="' + esc(p.id) + '">' + esc(ar ? "التفاصيل" : "Details") + "</button>" +
        '<a class="btn btn-primary btn-sm" href="/contact?product=' + encodeURIComponent(p.id) + '">' + esc(ar ? "اطلب استشارة" : "Consult") + "</a></div></article>";
    }).join("");
  }
  function productModal(D, lang, p) {
    const ar = lang === "ar";
    const title = ar ? p.title : p.name_en;
    const delivery = ar ? p.delivery : p.delivery.replace("أيام", "days").replace("أسابيع", "weeks").replace("أسبوع", "weeks").replace("يوماً", "days").replace("جلسات", "sessions").replace("اشتراك شهري", "Monthly subscription");
    const sup = p.support && p.support !== "0" && p.support !== "None" ? (ar ? "ر.س " + p.support : "SAR " + p.support) : (ar ? "يحدد حسب النطاق" : "Scoped separately");
    return '<button type="button" class="icon-btn modal-close" data-modal-close aria-label="' + esc(ar ? "إغلاق" : "Close") + '">✕</button>' +
      '<span class="product-id">' + esc(p.id) + "</span><h2 id=\"modalTitle\">" + esc(title) + "</h2>" +
      '<div class="tag-list">' + badge(p.status, lang) + "</div>" +
      "<p class=\"muted\">" + esc(ar ? p.value : p.desc_en) + "</p>" +
      '<div class="kv-grid">' +
      '<div class="kv"><b>' + esc(ar ? "حالة الجاهزية التفصيلية" : "Detailed readiness") + "</b><span>" + esc(ar ? p.readiness : p.readiness_en) + "</span></div>" +
      '<div class="kv"><b>' + esc(ar ? "التصنيف" : "Category") + "</b><span>" + esc(ar ? p.category : p.cat_en) + "</span></div>" +
      '<div class="kv"><b>' + esc(ar ? "نطاق السعر الاسترشادي (غير ملزم)" : "Indicative price range (non-binding)") + "</b><span>" + esc(priceText(p.price_min, p.price_max, lang, ar ? "ر.س" : "SAR")) + "</span></div>" +
      '<div class="kv"><b>' + esc(ar ? "دعم شهري استرشادي" : "Indicative monthly support") + "</b><span>" + esc(sup) + "</span></div>" +
      '<div class="kv"><b>' + esc(ar ? "مدة أولية غير ملزمة" : "Non-binding preliminary duration") + "</b><span>" + esc(delivery) + "</span></div>" +
      '<div class="kv"><b>' + esc(ar ? "معرّف الكتالوج" : "Catalog reference") + "</b><span>" + esc(p.id) + "</span></div>" +
      "</div>" +
      '<div class="notice notice-warn" style="margin-top:8px"><strong>' + esc(ar ? "شرط أو قيد مهم: " : "Important caveat: ") + "</strong>" + esc(p.caveat) + "</div>" +
      (p.whatsapp ? '<div class="notice notice-info" style="margin-top:0"><strong>' + esc(ar ? "تنبيه واتساب: " : "WhatsApp notice: ") + "</strong>" + esc(ar ? "أي اعتماد على واتساب في هذا النطاق يتطلب قناة رسمية وتحققًا من الأهلية والموافقات، ولا نعلن تكامل واتساب كميزة مفعّلة بالكامل حاليًا." : "Any WhatsApp dependency in this scope requires an official channel and eligibility/approval verification; we do not advertise WhatsApp integration as fully operational.") + "</div>" : "") +
      '<div class="form-actions"><a class="btn btn-primary" href="/contact?product=' + encodeURIComponent(p.id) + '">' + esc(ar ? "اطلب استشارة حول هذا العنصر" : "Request consultation for this item") + '</a><button type="button" class="btn btn-outline" data-modal-close>' + esc(ar ? "إغلاق" : "Close") + "</button></div>";
  }
  function packagesGrid(D, lang, limit) {
    const ar = lang === "ar";
    const list = limit ? D.packages.slice(0, limit) : D.packages;
    return '<div class="grid-3 packages-grid">' + list.map(function (p) {
      return '<article class="card package-card"><div class="card-top"><span class="package-code">' + esc(p.code) + "</span>" + badge("custom", lang) + "</div>" +
        "<h3>" + esc(ar ? p.name : p.name_en) + "</h3>" +
        '<div class="package-meta">' + esc(ar ? "الفئة المستهدفة: " : "Audience: ") + esc(ar ? p.audience : p.audience_en) + "</div>" +
        '<div class="package-price">' + (ar ? "تبدأ من " : "From ") + "<span>" + (ar ? "ر.س" : "SAR") + " " + p.price.toLocaleString("en-US") + "</span></div>" +
        '<div class="small" style="margin-bottom:10px">' + esc(ar ? "سعر استرشادي للتفاوض — غير ملزم" : "Indicative, negotiable price — non-binding") + "</div>" +
        "<p>" + esc(ar ? p.inclusions : p.inclusions_en) + "</p>" +
        '<div class="kv-grid" style="margin:0 0 12px">' +
        '<div class="kv"><b>' + esc(ar ? "دعم شهري استرشادي" : "Indicative support") + "</b><span>" + esc(ar ? p.monthly : p.monthly_en) + "</span></div>" +
        '<div class="kv"><b>' + esc(ar ? "مدة أولية غير مضمونة" : "Non-binding duration") + "</b><span>" + esc(ar ? p.duration : p.duration_en) + "</span></div></div>" +
        '<p class="small">' + esc(ar ? "النطاق: " : "Scope note: ") + esc(ar ? p.caveat : p.caveat_en) + "</p>" +
        (p.whatsapp ? '<p class="small" style="color:var(--warn)">' + esc(ar ? "مكونات واتساب تتطلب قناة رسمية معتمدة ولا تُعد مفعّلة تلقائيًا." : "WhatsApp components require an approved official channel and are not automatically enabled.") + "</p>" : "") +
        '<div class="card-actions"><a class="btn btn-primary btn-sm" href="/contact?package=' + encodeURIComponent(p.code) + '">' + esc(ar ? "اطلب عرضًا مخصصًا" : "Request a scoped quote") + "</a></div></article>";
    }).join("") + "</div>";
  }
  function faqsHTML(D, lang, limit) {
    return D.faqs.slice(0, limit || D.faqs.length).map(function (f) {
      return '<details class="faq-item"><summary>' + esc(lang === "ar" ? f.qar : f.qen) + "</summary><p>" + esc(lang === "ar" ? f.aar : f.aen) + "</p></details>";
    }).join("");
  }
  function flowTabs(D, lang, active) {
    return D.flowScenarios.map(function (f, i) {
      const on = i === active;
      return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? "active" : "") + '" data-flow-tab="' + i + '">' + esc(lang === "ar" ? f.ar : f.en) + "</button>";
    }).join("");
  }
  function flowPanel(D, lang, idx) {
    const f = D.flowScenarios[idx] || D.flowScenarios[0];
    const ar = lang === "ar";
    return '<div class="flow-panel" role="tabpanel"><h3 style="margin-top:0">' + esc(ar ? f.ar : f.en) + "</h3>" +
      '<p class="small">' + esc(ar ? "سيناريو توضيحي لمسار العمل — القنوات الخارجية والربط الفعلي يعتمدان على واجهات API المعتمدة بعد التحقق." : "Illustrative workflow scenario — external channels and live execution depend on verified, approved APIs.") + "</p>" +
      '<div class="flow-nodes">' + f.nodes.map(function (n, i) {
        return '<div class="flow-node"><span class="step-n">0' + (i + 1) + "</span>" + icon(D, n.ic) + "<span>" + esc(ar ? n.ar : n.en) + "</span></div>";
      }).join("") + "</div>" +
      '<ul class="flow-logs">' + f.logs.map(function (l) { return "<li>" + esc(ar ? l.ar : l.en) + "</li>"; }).join("") + "</ul></div>";
  }
  function relatedLinks(D, lang, ids) {
    const ar = lang === "ar";
    return '<div class="tag-list">' + ids.map(function (id) {
      const p = D.products.find(function (x) { return x.id === id; });
      if (!p) return "";
      return '<a class="tag" href="/catalog?product=' + encodeURIComponent(id) + '" style="padding:8px 13px">' + esc(id + " · " + (ar ? p.title : p.name_en)) + "</a>";
    }).join("") + "</div>";
  }
  return { esc, STATUS, statusLabel, badge, icon, statusLegend, platformCard, priorityCards, servicesGrid, agentsGrid, sectorsGrid, processSteps, layersGrid, securityGrid, techGroups, priceText, catalogCards, productModal, packagesGrid, faqsHTML, flowTabs, flowPanel, relatedLinks };
});
