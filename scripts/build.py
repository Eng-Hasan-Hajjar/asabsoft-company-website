import datetime
import html
import json
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://asabsoft.ai"
RE = "https://realestate.asabsoft.ai"

NAV = [
    ("home", "/", "الرئيسية", "Home"),
    ("about", "/about", "من نحن", "About"),
    ("agents", "/ai-agents", "الوكلاء الأذكياء", "AI Agents"),
    ("automation", "/automation", "الأتمتة", "Automation"),
    ("software", "/software", "البرمجيات", "Software"),
    ("industries", "/industries", "القطاعات", "Industries"),
    ("catalog", "/catalog", "الكتالوج والباقات", "Catalog"),
]


def page_url(key):
    if key == "home":
        return "/"
    for p in PAGES:
        if p["key"] == key:
            return "/" + p["file"][:-5]
    raise KeyError(key)

JOBS = []


def esc(s):
    return html.escape(str(s), quote=True)


def T(ar, en, tag="span", attrs=""):
    extra = (" " + attrs.strip()) if attrs and attrs.strip() else ""
    return f'<{tag} data-ar="{esc(ar)}" data-en="{esc(en)}"{extra}>{esc(ar)}</{tag}>'


def slot(kind, **kw):
    key = "job" + str(len(JOBS))
    JOBS.append(dict(key=key, kind=kind, **kw))
    attrs = f' data-render="{kind}"'
    if kw.get("idx"):
        attrs += ' data-idx="' + ",".join(str(i) for i in kw["idx"]) + '"'
    if kw.get("limit"):
        attrs += f' data-limit="{kw["limit"]}"'
    if kw.get("ids"):
        attrs += ' data-ids="' + ",".join(kw["ids"]) + '"'
    return f'<div{attrs}>@@{key}@@</div>'


def head_html(key, canonical, title_ar, title_en, desc_ar, desc_en):
    extra_schema = []
    if key != "home":
        extra_schema.append({
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "الرئيسية / Home", "item": BASE + "/"},
                {"@type": "ListItem", "position": 2, "name": title_ar, "item": canonical},
            ],
        })
    graph = [
        {"@type": "Organization", "@id": BASE + "/#organization", "name": "ASAB SOFT AI", "alternateName": "عصب سوفت",
         "url": BASE + "/", "description": desc_ar},
        {"@type": "WebSite", "@id": BASE + "/#website", "url": BASE + "/", "name": "ASAB SOFT AI",
         "inLanguage": ["ar", "en"], "publisher": {"@id": BASE + "/#organization"}},
        {"@type": "WebPage", "@id": canonical + "#webpage", "url": canonical, "name": title_ar, "alternateName": title_en, "description": desc_ar,
         "inLanguage": "ar", "isPartOf": {"@id": BASE + "/#website"}, "about": {"@id": BASE + "/#organization"}},
    ] + extra_schema
    ld = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False)
    en_url = canonical + "?lang=en"
    ar_url = canonical
    return f'''<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="dark">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc(title_ar)}</title>
<meta name="description" content="{esc(desc_ar)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#05070D">
<link rel="canonical" href="{ar_url}">
<link rel="alternate" hreflang="ar" href="{ar_url}">
<link rel="alternate" hreflang="en" href="{en_url}">
<link rel="alternate" hreflang="x-default" href="{ar_url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ASAB SOFT AI">
<meta property="og:title" content="{esc(title_ar)}">
<meta property="og:description" content="{esc(desc_ar)}">
<meta property="og:url" content="{ar_url}">
<meta property="og:locale" content="ar_SA">
<meta property="og:locale:alternate" content="en_US">
<meta property="og:image" content="{BASE}/assets/img/og-cover.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title_ar)}">
<meta name="twitter:description" content="{esc(desc_ar)}">
<link rel="icon" type="image/svg+xml" href="/assets/img/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/site.css?v=20261225-2">
<link rel="stylesheet" href="/assets/css/agent-widget.css?v=20261225-3">
<script src="/assets/js/boot.js?v=20261225-2"></script>
<script type="application/ld+json">{ld}</script>
<script defer src="/assets/js/data.js?v=20261225-2"></script>
<script defer src="/assets/js/renderers.js?v=20261225-2"></script>
<script defer src="/assets/js/site.js?v=20261225-2"></script>
<script defer src="/assets/js/agent-widget.js?v=20261225-3"></script>
</head>'''


def header_html(key):
    links = []
    for k, href, ar, en in NAV:
        cur = ' aria-current="page"' if k == key else ""
        links.append(f'<li><a href="{href}"{cur}>{T(ar, en)}</a></li>')
    mlinks = []
    for k, href, ar, en in NAV + [("contact", "/contact", "تواصل معنا", "Contact")]:
        cur = ' aria-current="page"' if k == key else ""
        mlinks.append(f'<a href="{href}"{cur}>{T(ar, en)}</a>')
    contact_cur = ' aria-current="page"' if key == "contact" else ""
    return f'''<body data-page="{key}" data-title-ar="" data-title-en="" data-desc-ar="" data-desc-en="">
<a class="skip-link" href="#mainContent">{T("تخطَّ إلى المحتوى الرئيسي", "Skip to main content")}</a>
<header class="site-header">
  <div class="container nav-inner">
    <a href="/" class="brand" aria-label="ASAB SOFT AI — Home">
      <img src="assets/img/logo.svg" alt="" width="40" height="40">
      <span><strong>ASAB SOFT</strong><small data-ar="الذكاء الاصطناعي والأتمتة · عصب سوفت" data-en="AI & Automation">الذكاء الاصطناعي والأتمتة · عصب سوفت</small></span>
    </a>
    <nav aria-label="التنقل الرئيسي" data-ar-label="التنقل الرئيسي" data-en-label="Primary navigation">
      <ul class="nav-links">{''.join(links)}</ul>
    </nav>
    <div class="nav-actions">
      <button type="button" class="lang-btn js-lang-toggle" aria-label="Switch language to English"><span data-lang-label>EN</span></button>
      <button type="button" class="icon-btn js-theme-toggle" aria-label="تفعيل الوضع الفاتح" aria-pressed="false"><span data-theme-icon aria-hidden="true">☀</span></button>
      <a href="/contact" class="btn btn-primary btn-sm header-cta"{contact_cur}>{T("اطلب استشارة", "Consult us")}</a>
      <button type="button" class="icon-btn burger" id="menuBtn" aria-label="فتح قائمة التنقل" data-ar-label="فتح قائمة التنقل" data-en-label="Open navigation menu" aria-expanded="false" aria-controls="mobileMenu">
        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
    </div>
  </div>
</header>
<div class="mobile-panel" id="mobileMenu">
  {''.join(mlinks)}
  <a href="/contact" class="btn btn-primary">{T("اطلب استشارة", "Request a consultation")}</a>
</div>'''


def footer_html():
    sol = [
        ("/ai-agents", "الوكلاء الأذكياء والمساعدات", "AI Agents & Assistants"),
        ("/automation", "أتمتة الأعمال", "Business Automation"),
        ("/software", "البرمجيات والمنتجات الرقمية", "Software & Digital Products"),
        ("/industries", "حلول القطاعات", "Industry Solutions"),
        ("/catalog", "الكتالوج والباقات الاسترشادية", "Catalog & Indicative Packages"),
    ]
    comp = [
        ("/about", "من نحن", "About ASAB SOFT"),
        ("/contact", "تواصل وطلب استشارة", "Contact & Consultation"),
        ("/catalog#packages", "الباقات الاسترشادية", "Indicative Packages"),
        ("/contact#privacy", "الخصوصية ونموذج التواصل", "Form Privacy & Local Data"),
    ]
    s_links = "".join(f"<li><a href=\"{h}\">{T(a, e)}</a></li>" for h, a, e in sol)
    c_links = "".join(f"<li><a href=\"{h}\">{T(a, e)}</a></li>" for h, a, e in comp)
    return f'''<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <a href="/" class="brand"><img src="assets/img/logo.svg" alt="" width="40" height="40" loading="lazy"><span><strong>ASAB SOFT</strong><small>AI & Automation · عصب سوفت</small></span></a>
        <p>{T("شريكك التقني للانتقال من العمليات التقليدية إلى العمليات الذكية والمؤتمتة — حلول ذكاء اصطناعي وأتمتة وبرمجيات مخصصة للشركات مع شفافية كاملة حول الجاهزية الفعلية لكل حل.", "Your technical partner moving from manual processes to intelligent, automated operations — AI, automation, and custom software with full transparency about real-world readiness.")}</p>
      </div>
      <div><h4>{T("الحلول والخدمات", "Solutions & Services")}</h4><ul>{s_links}</ul></div>
      <div><h4>{T("الشركة والمعلومات", "Company & Info")}</h4><ul>{c_links}</ul></div>
      <div>
        <h4>{T("المنصات والأصول المعتمدة", "Verified Online Platforms")}</h4>
        <ul>
          <li><a href="https://realestate.asabsoft.ai" target="_blank" rel="noopener">realestate.asabsoft.ai — {T("منصة العقارات العاملة", "Live real estate platform")}</a></li>
          <li><a href="https://asabsoft.ai">asabsoft.ai — {T("موقع الشركة", "Corporate website")}</a></li>
          <li><a href="/sitemap.xml">sitemap.xml</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© <span class="js-year">2026</span> ASAB SOFT — {T("جميع الحقوق محفوظة. الأسعار والمدد استرشادية ما لم تُعتمد بعقد رسمي.", "All rights reserved. Prices and durations are indicative unless contracted.")}</span>
      <span>{T("مساعد الدردشة الحي يتصل بخادم عصب سوفت الآمن ولا يُحفظ طلبه إلا بموافقتك؛ نموذج الملخص يعمل محليًا.", "The live chat assistant connects to ASAB SOFT's secure server and saves requests only with your consent; the summary form runs locally.")}</span>
    </div>
  </div>
</footer>
</body>
</html>'''


def breadcrumbs(current_ar, current_en):
    return f'''<div class="breadcrumbs"><div class="container"><ol>
<li><a href="/">{T("الرئيسية", "Home")}</a></li>
<li aria-current="page">{T(current_ar, current_en)}</li>
</ol></div></div>'''


def page_hero(key, current_ar, current_en, badge_st, eyebrow_ar, eyebrow_en, h1_ar, h1_en, lead_ar, lead_en, ctas=""):
    bc = "" if key == "home" else breadcrumbs(current_ar, current_en)
    b = "" if not badge_st else f'<div data-render-badge style="display:none"></div>'
    return f'''<section class="page-hero" style="padding-bottom:38px">
  {bc}
  <div class="container" style="position:relative;margin-top:{('18px' if bc else '0')}">
    <div class="tag-list" style="margin:0 0 14px">{T(eyebrow_ar, eyebrow_en, 'span', 'class="eyebrow"')}</div>
    <h1>{T(h1_ar, h1_en)}</h1>
    <p class="lead">{T(lead_ar, lead_en)}</p>
    <div class="hero-actions">{ctas or f'<a class="btn btn-primary" href="/contact">{T("اطلب استشارة مجانية أولية", "Request an initial consultation")}</a><a class="btn btn-outline" href="/catalog">{T("استعرض الكتالوج", "Browse catalog")}</a>'}</div>
  </div>
</section>'''


def section(eyebrow_ar, eyebrow_en, h_ar, h_en, p_ar, p_en, inner, alt=False, sid="", center=False):
    idattr = f' id="{sid}"' if sid else ""
    return f'''<section class="section{' section-alt' if alt else ''}"{idattr}>
  <div class="container">
    <div class="section-head{' center' if center else ''}">
      {T(eyebrow_ar, eyebrow_en, 'span', 'class="eyebrow"')}
      <h2>{T(h_ar, h_en)}</h2>
      <p>{T(p_ar, p_en)}</p>
    </div>
    {inner}
  </div>
</section>'''


def cta_band():
    return f'''<section class="section" style="padding-top:20px"><div class="container"><div class="cta-band">
  <div><h2>{T("لنحدد نطاقًا واقعيًا قبل أي التزام", "Let's define a realistic scope before any commitment")}</h2><p>{T("نراجع احتياجك، ونفرّق بوضوح بين ما هو عامل الآن وما يحتاج تخصيصًا أو تحققًا، ثم نقدّم عرضًا واضح النطاق والتكلفة.", "We review your needs, separate what is already working from what needs customization or verification, and provide a clear-scope proposal.")}</p></div>
  <div class="hero-actions"><a class="btn btn-primary" href="/contact">{T("ابدأ طلب استشارة", "Start a consultation request")}</a><a class="btn btn-outline" href="/catalog">{T("تصفح الكتالوج والباقات", "Browse catalog & packages")}</a></div>
</div></div></section>'''


def static_card(ic, badge_html, h_ar, h_en, p_ar, p_en, extra=""):
    return f'''<article class="card"><div class="card-top"><div class="card-icon"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12h8M12 8v8"/></svg></div>{badge_html}</div><h3>{T(h_ar, h_en)}</h3><p>{T(p_ar, p_en)}</p>{extra}</article>'''


PAGES = []

# 1. HOME
home_body = f'''
<section class="hero">
  <div class="hero-grid-bg" aria-hidden="true"></div>
  <div class="container hero-layout">
    <div class="hero-copy">
      {T("ASAB SOFT · الذكاء الاصطناعي والأتمتة", "ASAB SOFT · AI & Automation", "span", 'class="eyebrow"')}
      <h1><span data-ar="حلول ذكاء وأتمتة" data-en="Practical AI & automation">حلول ذكاء وأتمتة</span> <span class="grad-text" data-ar="تبني أعمالك بوضوح" data-en="built around your business">تبني أعمالك بوضوح</span></h1>
      <p class="lead">{T("نطوّر منصات برمجية ووكلاء ذكاء اصطناعي وحلول أتمتة مخصصة للشركات. نعرض عليك ما يعمل فعليًا اليوم بشفافية، ونميّزه بوضوح عن الحلول التي تتطلب تخصيصًا أو ما زالت قيد التطوير.", "We build software platforms, AI agents, and custom automation for businesses. We show you what works today and clearly separate it from solutions needing customization or still in development.")}</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="/catalog">{T("استكشف الكتالوج والباقات", "Explore catalog & packages")}</a>
        <a class="btn btn-outline" href="/contact">{T("اطلب استشارة", "Request a consultation")}</a>
        <a class="btn btn-ghost" href="{RE}" target="_blank" rel="noopener">{T("منصة العقارات العاملة ↗", "Live real estate platform ↗")}</a>
      </div>
      <div class="hero-chips">
        <span>{T("منصة عقارات عاملة ومُتحقق منها", "Verified live real estate platform")}</span>
        <span>{T("48 عنصرًا مصنّفًا حسب الجاهزية الفعلية", "48 items classified by real readiness")}</span>
        <span>{T("عربي RTL / إنجليزي LTR", "Arabic RTL / English LTR")}</span>
      </div>
      <div class="hero-stats">
        <div><strong>1</strong><span>{T("منصة عاملة مُتحقق منها", "Verified live platform")}</span></div>
        <div><strong>48</strong><span>{T("عنصر كتالوج مصنّف", "Classified catalog items")}</span></div>
        <div><strong>4</strong><span>{T("حالات جاهزية صريحة", "Explicit readiness statuses")}</span></div>
        <div><strong>2</strong><span>{T("لغتان RTL / LTR", "Languages RTL / LTR")}</span></div>
      </div>
    </div>
    <div class="hero-visual" id="heroVisual" aria-hidden="true">
      <div class="core-stage" id="coreStage">
        <div class="core-ring r1"></div><div class="core-ring r2"></div><div class="core-ring r3"></div>
        <div class="core-fallback"></div>
        <canvas id="coreCanvas"></canvas>
      </div>
      <div class="core-orbit-label c1">AI CORE</div><div class="core-orbit-label c2">RAG</div><div class="core-orbit-label c3">API</div>
    </div>
  </div>
</section>
{section("القدرات الأساسية", "Core capabilities", "أولوياتنا: حلول عملية بقيمة حقيقية", "Our priorities: practical, high-value capabilities", "نركّز على القدرات الأكثر طلبًا وتأثيرًا في الشركات، مع وسم واضح لحالة كل قدرة بدل ادعاء جاهزية جميع الخدمات بالكامل.", "We focus on the most in-demand business capabilities, with an honest status badge on each instead of claiming everything is a finished product.", slot("priorityCards"))}
{section("منتج عامل ومُتحقق منه", "Verified working product", "معاينة حقيقية قبل أي التزام", "See a working system before committing", "منصة إدارة العقارات والمقاولات تعمل على نطاقها المستقل ويمكن زيارتها مباشرة.", "Our real estate and contracting platform runs on its own domain and can be opened directly.", slot("platformCard"), alt=True)}
{section("الشفافية في الجاهزية", "Readiness transparency", "كيف نصنّف المنتجات والخدمات؟", "How we classify products and services", "أربع حالات واضحة تساعدك على فهم ما تشتريه أو تجرّبه، دون الخلط بين العرض التجريبي والتشغيل الإنتاجي النهائي.", "Four clear statuses help you distinguish a demo from production-ready delivery.", slot("statusLegend") + f'<div class="notice notice-warn" style="margin-top:24px"><strong>{T("تنبيه واتساب والمدد: ", "WhatsApp & timelines: ")}</strong>{T("لا نعلن تكامل واتساب كخدمة مفعّلة بالكامل حتى يتم التحقق من القناة الرسمية والصلاحيات. الأسعار والمدد في الكتالوج استرشادية غير ملزمة ولا نضمن جداول زمنية قبل تحديد النطاق.", "We do not advertise WhatsApp integration as fully operational until the official channel and permissions are verified. Catalog prices and durations are indicative and non-binding; timelines are confirmed only after scoping.")}</div>')}
{section("خدمات ذكاء وأنظمة متكاملة", "Integrated AI & systems", "قدراتنا في الذكاء الاصطناعي والأتمتة", "Our AI and automation services", "تُقدَّم هذه الخدمات كحلول مخصصة تُبنى حول بياناتك وعملياتك بعد مراجعة النطاق والتكاملات.", "Delivered as custom solutions built around your data and processes after scope and integration review.", slot("services", idx=[0, 2, 3, 6, 9, 11]) + '<div style="margin-top:26px"><a class="btn btn-outline" href="/ai-agents">' + T("تفاصيل الوكلاء والمساعدات", "AI agents details") + '</a> <a class="btn btn-outline" href="/automation">' + T("تفاصيل الأتمتة", "Automation details") + "</a></div>", sid="services")}
{section("منهجية العمل", "How we work", "منهجية من الاكتشاف إلى التشغيل", "A structured path from discovery to operation", "خطوات منهجية مرنة تُكيَّف مع حجم المشروع ولا تشكّل جدولًا زمنيًا ملزمًا بحد ذاتها.", "A flexible methodology adapted to each project size — not a binding schedule by itself.", slot("process"), alt=True)}
{section("أسئلة شائعة", "FAQ", "إجابات مباشرة قبل أن تبدأ", "Straight answers before you start", "", "", slot("faqs"))}
{cta_band()}
'''
PAGES.append(dict(key="home", file="index.html",
    ta="عصب سوفت ASAB SOFT | منصات العقارات، وكلاء الذكاء الاصطناعي وأتمتة الأعمال",
    te="ASAB SOFT | Real Estate Platforms, AI Agents & Business Automation",
    da="عصب سوفت ASAB SOFT: منصة إدارة عقارات عاملة، وكلاء ذكاء اصطناعي ومساعدات مؤسسية، أتمتة عمليات الأعمال، تطوير برمجيات مخصصة، وتكامل الأنظمة مع شفافية كاملة حول الجاهزية.",
    de="ASAB SOFT builds a live real estate platform, AI agents, corporate assistants, business automation, custom software, and system integrations with transparent readiness labels.",
    body=home_body))

# 2. ABOUT
about_what = '<div class="grid-2">' + \
    static_card("info", "", "من نحن وما الذي نركز عليه", "Who we are and what we focus on", "عصب سوفت فريق تقني متخصص في الذكاء الاصطناعي والأتمتة وتطوير البرمجيات المخصصة، يخدم الشركات التي تسعى لتحويل العمليات اليدوية والأنظمة المتفرقة إلى منظومات عمل ذكية وقابلة للقياس. نركز على حلول العقارات، والوكلاء الأذكياء، وأتمتة العمليات، وتكامل الأنظمة.", "ASAB SOFT is a technology team focused on AI, automation, and custom software development. We help businesses turn manual processes and fragmented tools into intelligent, measurable operations — with a focus on real estate, AI agents, process automation, and system integration.") + \
    static_card("link", T("منتج عامل مُتحقق منه", "Verified working product", "span", 'class="badge badge-verified"'), "حضور رقمي قابل للتحقق", "Verifiable digital footprint", "يمكنك معاينة موقع الشركة الثابت على asabsoft.ai ومنصة إدارة العقارات والمقاولات العاملة بشكل مستقل على realestate.asabsoft.ai. لا نعرض أرقامًا للعملاء أو شهادات أو تراخيص تجارية ما لم تكن موثقة ومعتمدة.", "You can inspect our corporate site at asabsoft.ai and our independent real estate and contracting platform at realestate.asabsoft.ai. We do not publish client counts, certifications, or commercial licenses unless documented and approved.") + '</div>'
about_body = (
    page_hero("about", "عن الشركة", "About the company", None, "عن عصب سوفت", "About ASAB SOFT",
              "تقنية ذكية تُبنى حول أعمالك، بصراحة حول ما يعمل اليوم", "Intelligent technology built around your business — with honesty about what works today",
              "نتخصص في تحويل العمليات المعقدة إلى أنظمة برمجية ووكلاء أذكياء وسير عمل مؤتمتة، مع التزام واضح بالدقة في وصف الجاهزية والتكلفة والنطاق.",
              "We turn complex operations into software platforms, intelligent agents, and automated workflows, with a clear commitment to accuracy about readiness, pricing, and scope.")
    + section("هويتنا ومصداقيتنا", "Identity & credibility", "فريق هندسي يضع الوضوح أولًا", "An engineering team putting clarity first", "لا نخلط بين الطموح التقني والمنتج الجاهز؛ كل حل يُعرض بحالة واضحة ويمكن مناقشته عبر نموذج أولي أو عرض مباشر.", "We do not confuse ambition with finished product status; every solution has a clear status and can be reviewed via a prototype or live system.", about_what)
    + section("معمارية الحلول", "Solution architecture", "كيف تتكامل طبقات الحل الذكي؟", "How the layers of an intelligent solution fit together", "من البيانات والمعرفة إلى الوكلاء والأتمتة وقنوات التواصل والأمان — تصميم طبقي يسهل صيانته وتوسيعه.", "From data and intelligence to agents, automation, communication channels, and security — a layered design that is easier to maintain and scale.", slot("layers"), alt=True)
    + section("مبادئ الأمان والحوكمة", "Security & governance", "ضوابط نعتمدها في تصميم الأنظمة", "Principles built into our system design", "تُطبَّق الضوابط المناسبة بحسب نطاق المشروع وحساسية البيانات والأنظمة المرتبطة.", "Controls are applied according to project scope, data sensitivity, and connected systems.", slot("security"))
    + section("أدوات ومنصات نتعامل معها", "Technologies we work with", "منظومة تقنية مرنة حسب المتطلبات", "Flexible technology stack matched to requirements", "اختيار الأدوات يعتمد على المتطلبات والتكلفة والتوافق؛ وذكر الأسماء أدناه للتقنيات لا يعني شراكة أو اعتمادًا رسميًا من تلك الشركات.", "Tool choices depend on requirements, cost, and compatibility. Naming a technology does not imply a partnership or official vendor endorsement.", slot("tech"), alt=True)
    + section("مراحل التعاون", "Engagement process", "كيف نعمل معك خطوة بخطوة؟", "How we work with you step by step", "نبدأ بفهم العملية قبل كتابة الكود، ونؤكد النطاق والتسليمات كتابةً قبل التنفيذ.", "We understand the process before writing code and confirm scope and deliverables in writing before implementation.", slot("process"))
    + section("الشفافية كمعيار ثابت", "Transparency standard", "أربع حالات نستخدمها دائمًا", "Four statuses we always use", "هذا التصنيف موحد في جميع صفحات الموقع والكتالوج.", "This classification is consistent across all pages and the catalog.", slot("statusLegend"), alt=True)
    + cta_band()
)
PAGES.append(dict(key="about", file="about.html",
    ta="من نحن | عصب سوفت ASAB SOFT — هويتنا ومنهجيتنا ومعايير الشفافية",
    te="About Us | ASAB SOFT — Identity, Methodology & Readiness Standards",
    da="تعرف على عصب سوفت: فريق تقني متخصص في الذكاء الاصطناعي والأتمتة والبرمجيات المخصصة، ومنصتنا العقارية العاملة، ومنهجيتنا في الأمان والشفافية حول جاهزية المنتجات.",
    de="Learn about ASAB SOFT: our AI, automation, and custom software focus, our live real estate platform, and our standards for security and honest readiness labeling.",
    body=about_body))

# 3. AI AGENTS
re_agent_spot = f'''<div class="spotlight" id="re-agent"><div>
  <div class="tag-list" style="margin:0 0 12px">{T("متاح للعرض التوضيحي", "Available for demonstration", "span", 'class="badge badge-demo"')}</div>
  <h2>{T("الوكيل العقاري الذكي", "Real Estate AI Agent")}</h2>
  <p>{T("وكيل متخصص في قطاع العقارات يساعد العملاء على البحث عن الوحدات المناسبة والاستفسار عن التوفر والأسعار وتأهيل طلب الحجز أو التواصل مع مندوب المبيعات. نعرض حاليًا سيناريو محاكاة توضيحي، بينما التشغيل الإنتاجي يتطلب ربطًا مباشرًا بقاعدة بيانات الوحدات وتحديثًا موثوقًا للأسعار وصلاحيات واضحة.", "A sector-focused agent helping prospects search units, check availability and pricing, and qualify viewings or sales handoff. A local illustrative simulation is shown today; production operation requires direct integration with verified unit data, current pricing, and clear permissions.")}</p>
  <div class="hero-actions" style="margin-top:22px">
    <a class="btn btn-primary" href="/catalog?product=AS-029">{T("بطاقة المنتج في الكتالوج (AS-029)", "Catalog item AS-029")}</a>
    <a class="btn btn-outline" href="contact.html?service=real-estate-ai-agent">{T("اطلب عرضًا مخصصًا", "Request a tailored walkthrough")}</a>
    <a class="btn btn-outline" href="{RE}" target="_blank" rel="noopener">{T("منصة العقارات العاملة ↗", "Live property platform ↗")}</a>
  </div>
</div><div class="spotlight-side">
  <h3 style="margin-top:0">{T("ما الذي يحتاجه الربط الإنتاجي؟", "What production deployment requires")}</h3>
  <ul class="check-list">
    <li>{T("مصدر بيانات عقاري موثوق وصلاحيات API معتمدة", "Trusted property data source and approved API access")}</li>
    <li>{T("قواعد واضحة لعرض الأسعار والتوفر وعدم اختلاق معلومات", "Strict rules for prices and availability to prevent fabrication")}</li>
    <li>{T("تحويل ذكي للموظف عند الحجز أو الاستفسار التعاقدي", "Staff handoff for bookings or contractual questions")}</li>
    <li>{T("القنوات الخارجية مثل واتساب تتطلب قناة رسمية وتحققًا مسبقًا", "External channels such as WhatsApp require an official verified channel")}</li>
  </ul>
</div></div>'''

chat_html = f'''<div class="chat-demo" id="assistantDemo">
  <div class="chat-head"><div><b>{T("مساعد عصب سوفت الحي للشركات", "ASAB SOFT live corporate assistant")}</b><span>{T("متصل بخادم عصب سوفت عبر قناة آمنة — وليس واتساب", "Connected to ASAB SOFT's server over a secure channel — not WhatsApp")}</span></div><span aria-hidden="true">◉</span></div>
  <div class="chat-messages" id="chatMessages" aria-live="polite"></div>
  <div class="chat-chips" id="chatChips"></div>
  <form class="chat-form" id="chatForm"><input type="text" id="chatInput" maxlength="300" required autocomplete="off" placeholder="اسأل عن خدماتنا أو التكاملات أو اطلب عرض سعر…" data-ar-ph="اسأل عن خدماتنا أو التكاملات أو اطلب عرض سعر…" data-en-ph="Ask about our services, integrations, or request a quote…" aria-label="سؤال للمساعد الحي" data-ar-label="سؤال للمساعد الحي" data-en-label="Question for live assistant"><button type="submit" class="btn btn-primary btn-sm">{T("إرسال", "Send")}</button></form>
</div>'''

agents_body = (
    page_hero("agents", "الوكلاء الأذكياء", "AI Agents & Assistants", None, "الذكاء الاصطناعي والمحادثة", "AI & Conversational Solutions",
              "وكلاء ذكاء اصطناعي ومساعدات مؤسسية بإشراف بشري", "AI agents and corporate assistants under human supervision",
              "نساعدك على تصميم مساعدات تفهم اللغة العربية وسياسات مؤسستك وتنفذ مهام محددة بصلاحيات واضحة — مع توضيح دقيق لما يمكن عرضه توضيحيًا اليوم وما يحتاج تخصيصًا وربطًا.",
              "We help design assistants that understand Arabic and your organization's policies and execute defined tasks under clear permissions — clearly distinguishing what can be demonstrated today from what needs integration and customization.",
              f'<a class="btn btn-primary" href="#assistantDemo">{T("جرّب المحاكاة المحلية", "Try the local simulation")}</a><a class="btn btn-outline" href="/catalog?cat=1">{T("عناصر الكتالوج الذكية", "AI catalog items")}</a>')
    + section("وكيل القطاع العقاري", "Real estate agent", "الوكيل العقاري: من المحاكاة إلى الربط الفعلي", "Real estate agent: from simulation to live integration", "", "", re_agent_spot)
    + section("تجربة تفاعلية صادقة", "Interactive demo", "جرّب محاكاة المساعد داخل المتصفح", "Try the in-browser assistant simulation", "هذه التجربة تستخدم قواعد محلية محددة مسبقًا للإجابة عن أسئلة شائعة حول شركتنا وحالة خدماتنا؛ وهي غير متصلة بخادم ذكاء اصطناعي أو قنوات مراسلة خارجية.", "This demo uses predefined local rules to answer common questions about our company and service readiness; it is not connected to an external AI server or messaging channels.", chat_html, alt=True, sid="simulation")
    + section("أدوار الوكلاء", "Agent roles", "أدوار وكلاء يمكن تخصيصها لمؤسستك", "Agent roles customizable for your organization", "الأدوار التالية تصاميم قدرات قابلة للبناء والتخصيص وليست جميعها صناديق جاهزة مفعّلة فورًا. كل دور يحتاج قاعدة معرفة وصلاحيات وتكاملات تتوافق مع بياناتك.", "These roles are customizable capability blueprints, not all instantly enabled off-the-shelf boxes. Each requires a knowledge base, permissions, and integrations matched to your data.", slot("agents") + f'<div class="notice notice-info" style="margin-top:24px"><strong>* {T("ملاحظة القنوات: ", "Channel note: ")}</strong>{T("الإشارة إلى WhatsApp ضمن الوسوم أو الأمثلة تخص قناة تكامل محتملة تتطلب التحقق من القناة الرسمية والأذونات، ولا تعني أن خدمة واتساب مفعّلة بالكامل حاليًا.", "References to WhatsApp in tags or examples describe a potential integration channel subject to official channel and permission verification, not a fully operational service today.")}</div>', sid="roles")
    + section("من كتالوج الذكاء الاصطناعي", "From the AI catalog", "نطاقات مساعدات مرتبطة وأسعارها الاسترشادية", "Related assistant scopes and indicative pricing", "اضغط أي عنصر لعرض سعره الاسترشادي وشرط الجاهزية والقيد الفني.", "Open any item to review its indicative price, readiness status, and technical caveats.", slot("related", ids=["AS-010", "AS-011", "AS-012", "AS-013", "AS-014", "AS-015", "AS-016", "AS-017", "AS-018"]), alt=True)
    + section("خدمات ذكاء مكملة", "Related AI services", "معالجة المعرفة والبيانات والوثائق", "Knowledge, data, and document capabilities", "", "", slot("services", idx=[3, 5, 7, 10, 11]))
    + cta_band()
)
PAGES.append(dict(key="agents", file="ai-agents.html",
    ta="وكلاء الذكاء الاصطناعي والمساعدات المؤسسية | عصب سوفت ASAB SOFT",
    te="AI Agents & Corporate Intelligent Assistants | ASAB SOFT",
    da="تصميم وكلاء ذكاء اصطناعي ومساعدات مؤسسية للعقارات وخدمة العملاء والمبيعات والمعرفة مع محاكاة تفاعلية محلية، وإشراف بشري، وتوضيح صريح لحالة تكامل واتساب.",
    de="Custom AI agents and corporate assistants for real estate, customer service, sales, and knowledge, with a local interactive simulation and transparent WhatsApp integration status.",
    body=agents_body))

# 4. AUTOMATION
integ_cards = '<div class="grid-3">' + \
    static_card("link", T("حل يتطلب تخصيصًا", "Solution requiring customization", "span", 'class="badge badge-custom"'), "واجهات API وWebhooks", "REST APIs & Webhooks", "ربط الأنظمة الداخلية والخارجية عبر واجهات برمجية موثقة مع معالجة الأخطاء وإعادة المحاولة وسجلات المتابعة.", "Connect internal and external systems through documented APIs with error handling, retries, and audit logs.") + \
    static_card("db", T("حل يتطلب تخصيصًا", "Solution requiring customization", "span", 'class="badge badge-custom"'), "ترحيل البيانات وExcel", "Data & Excel Migration", "تحويل ملفات Excel المتفرقة إلى قواعد بيانات منظمة مع تنظيف البيانات وضبط الجودة قبل الاعتماد التشغيلي.", "Turn scattered Excel sheets into structured databases with data cleaning and quality checks before operational use.") + \
    static_card("zap", T("حل يتطلب تخصيصًا", "Solution requiring customization", "span", 'class="badge badge-custom"'), "n8n وسير العمل والإشعارات", "n8n, Workflows & Notifications", "بناء تدفقات عمل آلية عبر n8n أو تطوير مخصص لربط النماذج والموافقات والتنبيهات ولوحات المتابعة.", "Build automated flows with n8n or custom code connecting forms, approvals, notifications, and tracking dashboards.") + '</div>'
auto_body = (
    page_hero("automation", "أتمتة الأعمال", "Business Automation", None, "أتمتة العمليات وتكامل الأنظمة", "Process Automation & System Integration",
              "أتمتة العمليات التي تستهلك وقت فريقك يوميًا", "Automate the processes consuming your team's day",
              "نحلل العملية كما تتم فعليًا، ثم نصمم تدفق عمل يقلل الإدخال المتكرر والأخطاء ويربط الأنظمة عبر قنوات موثقة — دون وعود بتكاملات غير متاحة أو مدد غير واقعية.",
              "We map how work actually happens, then design workflows that reduce repetitive entry and errors while connecting systems via verified interfaces — without promises on unavailable integrations or unrealistic timelines.",
              f'<a class="btn btn-primary" href="/catalog?cat=2">{T("أتمتة الكتالوج والأسعار الاسترشادية", "Automation catalog items")}</a><a class="btn btn-outline" href="contact.html?service=automation">{T("ناقش عملية تريد أتمتتها", "Discuss a process to automate")}</a>')
    + section("سيناريوهات توضيحية", "Workflow scenarios", "كيف تسير عملية الأتمتة خطوة بخطوة؟", "How an automated workflow runs step by step", "استعرض نماذج مرئية لمسارات عمل مقترحة. هذه السيناريوهات توضيحية ولا تنفذ عمليات حقيقية من داخل هذه الصفحة، وربط أي قناة خارجية يتطلب واجهة API معتمدة.", "Browse visual examples of proposed workflows. These scenarios are illustrative and execute no live transactions on this page; external channels require approved APIs.", slot("flowSection"))
    + section("خدمات الأتمتة", "Automation services", "حلول الأتمتة والتحليل المخصصة", "Custom automation and analytics solutions", "تُسعّر كل خدمة وتُجدول بعد فهم عدد الخطوات والأنظمة المرتبطة وحجم البيانات.", "Each service is priced and scheduled after reviewing step counts, connected systems, and data volume.", slot("services", idx=[2, 5, 7, 4, 3, 9]), alt=True)
    + section("التكامل مع أنظمتك", "System integration", "بياناتك وأنظمتك في منظومة واحدة", "Your data and systems working together", "الربط الناجح يبدأ من توثيق واجهات البرمجة وصلاحيات الوصول وبيئة اختبار آمنة.", "Successful integration starts with API documentation, access permissions, and a safe test environment.", integ_cards + f'<div class="notice notice-info" style="margin-top:24px"><strong>{T("شرط التكامل: ", "Integration requirement: ")}</strong>{T("توافر واجهة API رسمية ووثائقها وصلاحيات الحساب شرط أساسي. أي ربط مع واتساب أو خدمات طرف ثالث يخضع لسياسات ورسوم وموافقات المزود ولا يُفترض جاهزيته تلقائيًا.", "An official API, documentation, and account permissions are prerequisites. Any connection to WhatsApp or third-party services is subject to provider policies, fees, and approvals and cannot be assumed ready by default.")}</div>', sid="integrations")
    + section("منهجية التنفيذ", "Delivery methodology", "خطوات مدروسة لتقليل المخاطر", "Structured steps to reduce risk", "", "", slot("process"), alt=True)
    + section("عناصر الكتالوج المرتبطة", "Related catalog scopes", "اختر نطاقًا أوليًا للأتمتة", "Shortlist an initial automation scope", "", "", slot("related", ids=["AS-019", "AS-020", "AS-021", "AS-022", "AS-023", "AS-024", "AS-025", "AS-026", "AS-027", "AS-028"]))
    + cta_band()
)
PAGES.append(dict(key="automation", file="automation.html",
    ta="أتمتة العمليات التجارية وتكامل الأنظمة | عصب سوفت ASAB SOFT",
    te="Business Process Automation & System Integrations | ASAB SOFT",
    da="حلول أتمتة العمليات التجارية وسير العمل وn8n وربط الأنظمة عبر REST API وWebhooks وترحيل Excel إلى قواعد البيانات مع نماذج سيناريوهات توضيحية وأسعار استرشادية.",
    de="Business process automation, n8n workflows, REST API and webhook integrations, and Excel-to-database migration with illustrative scenarios and indicative pricing.",
    body=auto_body))

# 5. SOFTWARE
sw_cards_data = [
    ("تطبيقات ويب وبوابات مخصصة", "Custom web apps & portals", "أنظمة داخلية وبوابات عملاء وشركاء مصممة حول سير العمل والصلاحيات الخاصة بمؤسستك.", "Internal tools and customer or partner portals designed around your workflows and permissions.", "/catalog?product=AS-042"),
    ("المنصات والمواقع العقارية", "Property portals & platforms", "منصات إدارة وتشغيل عقاري مثل منصتنا العاملة، ومواقع عرض وحدات واستقبال استفسارات حسب النطاق.", "Operational property platforms like our live system, plus listing and enquiry websites scoped to your needs.", "/catalog?product=AS-007"),
    ("أنظمة CRM وإدارة الطلبات", "CRM & request management", "إدارة العملاء المحتملين ومراحل البيع وطلبات الخدمة والصيانة والتذاكر مع مسارات متابعة واضحة.", "Lead pipelines, sales stages, service and maintenance requests, and support tickets with clear tracking.", "/catalog?product=AS-019"),
    ("لوحات المؤشرات والتقارير", "Dashboards & reporting", "لوحات متابعة تنفيذية ورسوم بيانية تعرض المؤشرات الفعلية المتاحة من بيانات أنظمتك بجودة موثوقة.", "Executive dashboards and charts showing real KPIs from your systems, dependent on data availability and quality.", "/catalog?product=AS-025"),
    ("المواقع المؤسسية وكتالوجات المنتجات", "Corporate & catalog websites", "مواقع تعريفية متعددة اللغات وكتالوجات رقمية قابلة للبحث وتهيئة استضافة ونشر آمنة وسريعة.", "Bilingual corporate websites, searchable digital catalogs, and secure, fast hosting and deployment setups.", "/catalog?cat=0"),
    ("صيانة وتطوير مستمر", "Managed maintenance & evolution", "عقود صيانة وتطوير وتحسين مستمر بنطاق واضح ومستوى خدمة يُتفق عليه تعاقديًا دون وعود افتراضية.", "Maintenance and continuous improvement agreements with an explicitly agreed scope and SLA.", "/catalog?product=AS-045"),
]
sw_cards = '<div class="grid-3">' + "".join(
    f'<article class="card"><div class="card-top"><span class="badge badge-custom">حل يتطلب تخصيصًا</span><span class="small">{T("برمجيات مخصصة", "Custom software")}</span></div><h3>{T(a, e)}</h3><p>{T(da, de)}</p><a class="card-link" href="{href}">{T("النطاق والسعر الاسترشادي", "Scope & indicative pricing")}</a></article>'
    for a, e, da, de, href in sw_cards_data) + '</div>'
software_body = (
    page_hero("software", "البرمجيات والمنتجات الرقمية", "Software & Digital Products", None, "تطوير البرمجيات المخصصة", "Custom Software Development",
              "برمجيات مصممة حول عملك، ومنصة عاملة يمكنك معاينتها", "Software built around your business — and a live platform you can inspect",
              "نطوّر منصات وأنظمة ويب وبوابات وأدوات تشغيلية داخلية، ونفرق بوضوح بين المنصات العاملة والأصول السابقة التي تحتاج مراجعة أو تخصيصًا.",
              "We build platforms, web systems, portals, and internal operational tools — clearly separating live platforms from prior or training assets that still need review or customization.")
    + section("منتج عامل مُتحقق منه", "Verified software product", "منصة العقارات والمقاولات: دليلنا العملي", "Real Estate & Contracting Platform: our practical proof", "منصة مستقلة قائمة فعليًا ومنفصلة تمامًا عن موقع الشركة التعريفي، ويمكن فتحها مباشرة عبر الرابط أدناه.", "A real, independent production platform, separate from this corporate website and directly accessible below.", slot("platformCard"))
    + section("مجالات تطوير البرمجيات", "Software capabilities", "ماذا يمكننا تطويره لمؤسستك؟", "What we can build for your organization", "جميع الحلول التالية تُبنى حسب نطاق محدد وتُسعّر بعد تحليل المتطلبات.", "All solutions below are built to an agreed scope and priced after requirements analysis.", sw_cards, alt=True)
    + section("أصول سابقة وتعليمية — بصراحة", "Prior & training assets", "أصول لها سياق خاص لا تُعرض كمنتجات نهائية", "Assets with specific readiness constraints", "بعض الأنظمة في الكتالوج مبنية على أصول سابقة أو نماذج تعليمية وتحتاج تدقيق الحقوق والأمان وجاهزية الإنتاج قبل أي استخدام تجاري.", "Some catalog items build on prior assets or training prototypes and require rights, security, and production-readiness review before commercial use.", slot("related", ids=["AS-007", "AS-043", "AS-044"]) + f'<div class="notice notice-warn" style="margin-top:20px">{T("مثال على الشفافية: نظام إدارة مخبر الأسنان (AS-044) أصل تعليمي يحتاج جاهزية إنتاجية واختبارات قبل أي استخدام، ولا نعرضه كمنتج طبي معتمد. نظام التوظيف (AS-043) أصل سابق يحتاج مراجعة ومراجعة الحقوق.", "Example of transparency: the dental laboratory system (AS-044) is a training asset needing production readiness and testing and is not presented as a certified medical product. The recruitment system (AS-043) is a prior asset requiring review and rights verification.")}</div>')
    + section("تقنيات التطوير", "Technology foundation", "أدوات حديثة بمرونة في الاختيار", "Modern tools, chosen pragmatically", "نختار التقنية الأنسب لحالة الاستخدام وفريق العميل ومتطلبات الاستضافة، ولا يعني إدراج الأداة اعتمادًا رسميًا من مزودها.", "We choose technology fit for the use case, client team, and hosting requirements; listing a tool does not imply vendor endorsement.", slot("tech"), alt=True)
    + section("منهجية التطوير", "Development process", "دورة تطوير منظمة وقابلة للمراجعة", "An organized, reviewable development cycle", "", "", slot("process"))
    + cta_band()
)
PAGES.append(dict(key="software", file="software.html",
    ta="تطوير البرمجيات والمنتجات الرقمية ومنصة العقارات | عصب سوفت ASAB SOFT",
    te="Custom Software Development & Live Real Estate Platform | ASAB SOFT",
    da="تطوير تطبيقات ويب ومنصات مخصصة وبوابات وأنظمة CRM ولوحات مؤشرات، مع منصة عقارات ومقاولات عاملة ومُتحقق منها على realestate.asabsoft.ai.",
    de="Custom web applications, portals, CRM, dashboards, and operational platforms, backed by a verified live real estate and contracting platform.",
    body=software_body))

# 6. INDUSTRIES
re_ind = f'''<div class="notice notice-info" style="margin-bottom:28px;display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between">
  <div style="max-width:780px"><strong>{T("العقارات قطاعنا الأكثر نضجًا:", "Real estate is our most mature sector:")}</strong> {T("لدينا منصة عاملة ومُتحقق منها لإدارة العقارات والمقاولات على realestate.asabsoft.ai، إلى جانب وكيل عقاري ذكي متاح للمحاكاة وعناصر قطاعية أخرى في الكتالوج مخصصة أو قيد التطوير بحسب بطاقة كل عنصر.", "We have a verified live real estate and contracting platform at realestate.asabsoft.ai, plus a real-estate AI agent available for simulation and additional sector catalog items with their own customization or development status.")}</div>
  <a class="btn btn-primary btn-sm" href="/software#realestate-platform">{T("معاينة منصة العقارات", "View property platform")}</a>
</div>'''
industries_body = (
    page_hero("industries", "حلول القطاعات", "Industry Solutions", None, "حلول حسب طبيعة القطاع", "Solutions Tailored by Sector",
              "حلول ذكاء وأتمتة تبدأ من تحديات القطاع الحقيقية", "AI and automation starting from real sector challenges",
              "نصمم الحلول حول نقاط الألم الفعلية في كل قطاع: العقارات والمقاولات، التصنيع، الضيافة والمطاعم، التجزئة، التعليم، والخدمات. تصنيفات الجاهزية في الكتالوج تُطبق على كل حل.",
              "We design solutions around real pain points in each sector: real estate and contracting, manufacturing, hospitality and restaurants, retail, education, and services. Catalog readiness labels apply to every solution.")
    + section("قطاعات نخدمها", "Sectors we serve", "التحديات واتجاهات الحل لكل قطاع", "Challenges and solution directions by sector", "الحلول المعروضة هنا اتجاهات مخصصة للبناء والتكامل، ويمكن ربطها بعناصر كتالوج محددة لمعرفة نطاقات الأسعار الاسترشادية.", "Directions shown here are custom solution scopes that can be linked to specific catalog items for indicative pricing.", re_ind + slot("sectors"), center=False)
    + section("منهج التكييف القطاعي", "Sector adaptation method", "كيف نكيّف الحل لقطاعك؟", "How we adapt a solution to your sector", "", "", slot("process"), alt=True)
    + section("تصفح الكتالوج حسب التصنيف", "Browse catalog categories", "انتقل مباشرة إلى نطاقات الأسعار الاسترشادية", "Jump straight to indicative price scopes", "جميع الأسعار استرشادية غير ملزمة، وكل عنصر يوضح حالة جاهزيته الفعلية وشروطه.", "All prices are indicative and non-binding, and each item states its actual readiness and conditions.",
              '<div class="chip-row">' + "".join(f'<a class="chip" href="/catalog?cat={i}">{T(a, e)}</a>' for i, (a, e) in enumerate(zip([
                  "المواقع والحضور الرقمي", "الذكاء الاصطناعي والمحادثة", "الأتمتة وCRM والتكامل", "العقارات وإدارة الأملاك",
                  "الشقق المخدومة والضيافة", "المطاعم والمقاهي", "السوبر ماركت والتجزئة", "الأنظمة والخدمات الاحترافية"
              ], [
                  "Websites & Digital Presence", "AI & Conversational Solutions", "Automation, CRM & Integrations", "Real Estate & Property",
                  "Serviced Apartments & Hospitality", "Restaurants & Cafés", "Retail & Supermarkets", "Custom Systems & Services"
              ]))) + "</div>")
    + cta_band()
)
PAGES.append(dict(key="industries", file="industries.html",
    ta="حلول الذكاء الاصطناعي والأتمتة للقطاعات | عصب سوفت ASAB SOFT",
    te="Industry AI & Automation Solutions — Real Estate, Hospitality, Retail & More | ASAB SOFT",
    da="حلول ذكاء اصطناعي وأتمتة وبرمجيات مخصصة لقطاعات العقارات والمقاولات، المصانع، المطاعم والفنادق، التجزئة، التعليم، الخدمات المالية والإدارية وغيرها.",
    de="Custom AI, automation, and software solutions for real estate, contracting, factories, restaurants and hospitality, retail, education, and business services.",
    body=industries_body))

# 7. CATALOG
JOBS.append({"key": "catChipsMain", "kind": "categoryChips"})
JOBS.append({"key": "catalogInitialJob", "kind": "catalogInitial", "lang": "ar"})
cat_controls = f'''<div class="filters-panel">
  <div class="filters-row">
    <div class="search-field field"><label for="catalogSearch">{T("البحث في 48 منتجًا وخدمة", "Search all 48 products and services")}</label><input type="search" id="catalogSearch" placeholder="ابحث بالاسم، الوصف، الرمز مثل AS-042 أو التصنيف…" data-ar-ph="ابحث بالاسم، الوصف، الرمز مثل AS-042 أو التصنيف…" data-en-ph="Search by name, description, ID like AS-042, or category…"></div>
    <div class="field"><label for="statusFilter">{T("حالة الجاهزية", "Readiness status")}</label><select id="statusFilter">
      {T("جميع الحالات", "All statuses", "option", 'value="all"')}
      {T("حل يتطلب تخصيصًا (32)", "Requires customization (32)", "option", 'value="custom"')}
      {T("متاح للعرض التوضيحي (2)", "Available for demo (2)", "option", 'value="demo"')}
      {T("قيد التطوير / غير مكتمل (14)", "Planned / unfinished (14)", "option", 'value="planned"')}
      {T("منتج عامل مُتحقق منه (المنصة أعلاه)", "Verified product (platform above)", "option", 'value="verified"')}
    </select></div>
    <div class="field"><label for="sortSelect">{T("ترتيب النتائج", "Sort results")}</label><select id="sortSelect">
      {T("الترتيب الافتراضي (الرمز)", "Default (ID order)", "option", 'value="default"')}
      {T("السعر الأدنى: من الأقل للأعلى", "Starting price: low to high", "option", 'value="priceAsc"')}
      {T("السعر الأدنى: من الأعلى للأقل", "Starting price: high to low", "option", 'value="priceDesc"')}
      {T("أبجديًا حسب اللغة الحالية", "Alphabetical (current language)", "option", 'value="nameAsc"')}
    </select></div>
  </div>
  <div class="chip-row" id="categoryChips" role="group" aria-label="تصفية حسب التصنيف">@@catChipsMain@@</div>
  <div class="results-bar" style="margin:0">
    <div><span id="resultsCount" role="status" aria-live="polite">عرض 12 من أصل 48 عنصر مطابق</span> <button type="button" class="btn btn-outline btn-sm" id="resetFiltersBtn" style="display:none">{T("إعادة ضبط الفلاتر", "Reset filters")}</button></div>
    <span class="small">{T("الأسعار بالريال السعودي واسترشادية غير ملزمة", "Prices in SAR are indicative and non-binding")}</span>
  </div>
</div>
<div class="catalog-grid grid-3" id="catalogGrid">@@catalogInitialJob@@</div>
<div class="show-more-wrap">
  <button type="button" class="btn btn-primary" id="showMoreBtn">عرض المزيد (36 متبقي)</button>
</div>
<div class="modal-backdrop" id="productModal">
  <div class="modal" id="productModalContent" role="dialog" aria-modal="true" aria-labelledby="modalTitle"></div>
</div>'''

pkg_notes = f'''<div class="notice notice-info" style="margin-top:26px">
  <strong>{T("كيف تقرأ الأسعار والباقات؟", "How to read prices and packages?")}</strong>
  <ul class="check-list" style="margin-top:12px;margin-bottom:0">
    <li>{T("جميع الأسعار والمدد استرشادية ومقترحة للتفاوض وليست عروضًا ملزمة أو مددًا مضمونة.", "All prices and durations are indicative for negotiation, not binding quotes or guaranteed timelines.")}</li>
    <li>{T("تكلفة التأسيس تُدفع عادةً لمرة واحدة، والدعم الشهري اختياري بحسب الاتفاق المكتوب.", "Setup fees are typically one-time; monthly support is optional under a written agreement.")}</li>
    <li>{T("رسوم استهلاك نماذج الذكاء الاصطناعي والرسائل والاستضافة والنطاقات والضرائب تُحسب منفصلة ما لم يُنص على غير ذلك.", "AI model usage, messaging, hosting, domains, and taxes are separate unless explicitly included.")}</li>
    <li>{T("الباقات التي تشمل عناصر واتساب تتطلب قناة رسمية معتمدة، ولا نعلن واتساب كخدمة مفعّلة بالكامل حاليًا.", "Packages containing WhatsApp elements require an approved official channel; we do not advertise WhatsApp as fully operational.")}</li>
  </ul>
</div>'''

catalog_body = (
    page_hero("catalog", "الكتالوج والباقات", "Catalog & Packages", None, "48 عنصرًا · 8 تصنيفات · 6 باقات استرشادية", "48 items · 8 categories · 6 indicative packages",
              "كتالوج المنتجات والخدمات وباقات الأسعار الاسترشادية", "Product & service catalog with indicative packages",
              "لا ندّعي أن جميع عناصر الكتالوج الأربعة والأربعين منتجات جاهزة مكتملة. الكتالوج يجمع نطاقات خدمات وحلول بجاهزية متفاوتة، وكل بطاقة تحمل حالة واضحة وقيدًا فنيًا صريحًا وسعرًا استرشاديًا قابلًا للتفاوض.",
              "We do not claim all 48 catalog items are finished, ready-made products. The catalog lists service and solution scopes with varying readiness; every card carries a clear status, explicit technical caveats, and an indicative negotiable price range.",
              f'<a class="btn btn-primary" href="#catalogGrid">{T("تصفح 48 عنصرًا", "Browse 48 items")}</a><a class="btn btn-outline" href="#packages">{T("الباقات الست الاسترشادية", "Six indicative packages")}</a>')
    + section("دليل الحالات", "Status guide", "أربع حالات فقط — واضحة في كل بطاقة", "Four statuses — clear on every card", "الحالات تحدد طبيعة ما يمكنك الحصول عليه اليوم. منتجنا العامل المُتحقق منه معروض بشكل مستقل أسفله.", "Statuses define what you can actually get today. Our verified working product is presented separately below.", slot("statusLegend"))
    + section("المنتج العامل المُتحقق منه", "Verified working product", "منصة قائمة قبل الكتالوج الاسترشادي", "A live platform before the indicative catalog", "على عكس عناصر الكتالوج ذات النطاقات المتفاوتة، هذه المنصة قائمة وعاملة ويمكن فتحها الآن.", "Unlike the varying scopes in the catalog, this platform is live and open now.", slot("platformCard"), alt=True)
    + section("الكتالوج الكامل", "Full catalog", "ابحث وصفِّ حسب التصنيف أو حالة الجاهزية أو السعر", "Search and filter by category, readiness status, or price", "يدعم البحث العربية والإنجليزية وأرقام المنتجات (AS-001 إلى AS-048). افتح «التفاصيل» لرؤية الشروط والقيود كاملة.", "Search supports Arabic, English, and item IDs (AS-001 to AS-048). Open Details to see full conditions and caveats.", cat_controls, sid="catalog")
    + section("الباقات التجارية الاسترشادية", "Indicative commercial packages", "ست باقات مقترحة كنقاط بداية للنطاق", "Six proposed packages as starting scopes", "هذه الباقات مستخرجة من كتالوج التسعير بتاريخ 2026-11-01 وهي نقاط بداية قابلة للتفاوض، وليست عروض أسعار نهائية.", "These packages come from the November 1, 2026 catalog pricing reference and are negotiable starting scopes, not final quotes.", slot("packages") + pkg_notes, alt=True, sid="packages")
    + section("أسئلة الكتالوج والأسعار", "Catalog & pricing FAQ", "ما يجب معرفته قبل طلب عرض سعر", "What to know before requesting a quote", "", "", slot("faqs"))
    + cta_band()
)
PAGES.append(dict(key="catalog", file="catalog.html",
    ta="كتالوج المنتجات والخدمات والباقات الاسترشادية (48 عنصرًا) | عصب سوفت ASAB SOFT",
    te="Product & Service Catalog and Indicative Packages (48 Items) | ASAB SOFT",
    da="كتالوج عصب سوفت يضم 48 منتجًا وخدمة في 8 تصنيفات مع حالة جاهزية صادقة لكل عنصر، وأسعار استرشادية بالريال السعودي، و6 باقات مقترحة قابلة للتفاوض.",
    de="Explore ASAB SOFT's 48-item catalog across 8 categories with honest readiness statuses, indicative SAR price ranges, and 6 negotiable packages.",
    body=catalog_body))

# 8. CONTACT
privacy_block = f'''<section class="section section-alt" id="privacy"><div class="container"><div class="section-head"><span class="eyebrow">الخصوصية</span><h2>{T("خصوصية بيانات نموذج الاستشارة", "Consultation form privacy")}</h2><p>{T("صُمم النموذج ليعمل بالكامل داخل متصفحك دون إرسال البيانات إلى خادم أو تخزينها في قواعد بيانات الموقع.", "The form is designed to run entirely in your browser without sending data to a server or storing it in website databases.")}</p></div>
<div class="grid-2">
  <div class="card"><h3 style="margin-top:0">{T("ما الذي يُحفظ على جهازك؟", "What is stored on your device?")}</h3><p>{T("يخزن الموقع فقط تفضيل اللغة والسمة (داكن/فاتح) في localStorage لتحسين التصفح. لا نستخدم ملفات تتبع إعلانية أو أدوات تحليلات طرف ثالث في هذه النسخة.", "The site stores only language and theme preferences in localStorage to improve browsing. This version uses no advertising trackers or third-party analytics scripts.")}</p></div>
  <div class="card"><h3 style="margin-top:0">{T("كيف تُشارك ملخص طلبك؟", "How do you share your request summary?")}</h3><p>{T("بعد توليد الملخص ونسخه أو تنزيله كملف TXT، يمكنك حفظه أو مشاركته عبر القناة الرسمية المعتمدة التي نتفق عليها معك عند تواصلك معنا. لا ترسل بيانات حساسة أو أسرارًا تجارية قبل اعتماد قناة التواصل.", "Once you generate, copy, or download your TXT summary, you can keep it or share it through an agreed official channel. Do not include sensitive secrets before a communication channel is confirmed.")}</p></div>
</div></div></section>'''

contact_info = f'''<div class="info-stack">
  <div class="info-card"><h3>{T("الأصول الرقمية المعتمدة", "Verified online channels")}</h3>
    <p>{T("النطاق الرسمي لموقع الشركة:", "Official corporate domain:")}<br><a class="link" href="https://asabsoft.ai">https://asabsoft.ai</a></p>
    <p style="margin-top:12px">{T("منصة العقارات والمقاولات العاملة:", "Live real estate platform:")}<br><a class="link" href="{RE}" target="_blank" rel="noopener">https://realestate.asabsoft.ai ↗</a></p>
  </div>
  <div class="info-card"><h3>{T("قنوات التواصل المباشر — صراحة تامة", "Direct contact channels — full transparency")}</h3>
    <p>{T("لم ننشر رقم هاتف أو بريدًا إلكترونيًا رسميًا أو رقم واتساب في هذه الصفحة لأن بيانات التواصل المعتمدة للنشر لم تُعتمد بعد. لن نختلق عناوين أو أرقامًا غير موثقة.", "We have not published an official phone number, company email, or WhatsApp number here because approved public contact details have not yet been confirmed for publication. We do not invent unverified addresses or numbers.")}</p>
    <p class="small" style="margin-top:10px;color:var(--warn)">{T("خدمة تكامل واتساب للعملاء غير معلنة كميزة مفعّلة بالكامل حتى تُتحقق القناة الرسمية.", "Customer WhatsApp integration is not advertised as fully operational until verified.")}</p>
  </div>
  <div class="info-card"><h3>{T("ماذا يحدث بعد طلبك؟", "What happens next?")}</h3>
    <ul class="check-list">
      <li>{T("تولّد ملخصًا منظمًا لاحتياجك أو المنتج المختار.", "You generate a structured summary of your need or selected item.")}</li>
      <li>{T("عند تبادل قناة تواصل معتمدة، نراجع النطاق والجاهزية الفنية.", "Once an approved contact channel is exchanged, we review technical scope and readiness.")}</li>
      <li>{T("يُقدَّم عرض فني ومالي واضح بالمدة والتكلفة قبل أي التزام تنفيذي.", "A clear technical and commercial proposal is provided before any execution commitment.")}</li>
    </ul>
  </div>
</div>'''

contact_form = f'''<div class="form-card">
  <h2 style="margin-top:0;font-size:1.4rem">{T("نموذج طلب استشارة أو عرض توضيحي", "Consultation & demo request form")}</h2>
  <p class="muted small" style="margin-bottom:20px">{T("الحقول المعلّمة بـ * مطلوبة لتوليد ملخص مكتمل. لا يتم إرسال أي بيانات تلقائيًا.", "Fields marked * are required to generate a complete summary. Nothing is sent automatically.")}</p>
  <form id="consultForm">
    <div class="form-grid">
      <div class="field"><label for="leadName" data-ar="الاسم الكريم *" data-en="Full name *">الاسم الكريم *</label><input id="leadName" name="name" type="text" required maxlength="90" autocomplete="name" placeholder="اكتب اسمك" data-ar-ph="اكتب اسمك" data-en-ph="Your name"></div>
      <div class="field"><label for="leadCompany" data-ar="اسم الشركة أو الجهة" data-en="Company or organization">اسم الشركة أو الجهة</label><input id="leadCompany" name="company" type="text" maxlength="100" autocomplete="organization" placeholder="اختياري" data-ar-ph="اختياري" data-en-ph="Optional"></div>
      <div class="field full"><label for="leadContact" data-ar="وسيلة تواصل تود مشاركتها في الملخص" data-en="Contact detail to include in summary">وسيلة تواصل تود مشاركتها في الملخص</label><input id="leadContact" name="contact" type="text" maxlength="120" placeholder="بريد إلكتروني أو هاتف تفضّل استخدامه عند التواصل" data-ar-ph="بريد إلكتروني أو هاتف تفضّل استخدامه عند التواصل" data-en-ph="Email or phone you prefer for follow-up"></div>
      <div class="field full"><label for="leadService" data-ar="الخدمة أو المنتج أو الباقة محل الاهتمام *" data-en="Service, product, or package of interest *">الخدمة أو المنتج أو الباقة محل الاهتمام *</label><select id="leadService" name="service" required><option value="general">استشارة عامة / تحديد الاحتياج</option></select></div>
      <div class="field full"><label for="leadBudget" data-ar="نطاق ميزانية استرشادي (اختياري)" data-en="Indicative budget band (optional)">نطاق ميزانية استرشادي (اختياري)</label><select id="leadBudget" name="budget">
        {T("غير محدد حاليًا", "Not specified yet", "option", 'value="unspecified"')}
        {T("أقل من 5,000 ر.س", "Under SAR 5,000", "option", 'value="lt5k"')}
        {T("5,000 – 15,000 ر.س", "SAR 5,000 – 15,000", "option", 'value="5k-15k"')}
        {T("15,000 – 35,000 ر.س", "SAR 15,000 – 35,000", "option", 'value="15k-35k"')}
        {T("أكثر من 35,000 ر.س", "Above SAR 35,000", "option", 'value="gt35k"')}
      </select></div>
      <div class="field full"><label for="leadMessage" data-ar="صف الاحتياج أو المشكلة التي تريد حلها *" data-en="Describe your requirement or challenge *">صف الاحتياج أو المشكلة التي تريد حلها *</label><textarea id="leadMessage" name="message" required minlength="10" maxlength="1500" placeholder="مثال: لدينا مكتب عقاري ونريد أتمتة استفسارات المستأجرين وربطها بنظام المتابعة…" data-ar-ph="مثال: لدينا مكتب عقاري ونريد أتمتة استفسارات المستأجرين وربطها بنظام المتابعة…" data-en-ph="Example: we manage properties and want to automate tenant inquiries connected to our tracking system…"></textarea></div>
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn-primary">{T("توليد الملخص ونسخه", "Generate & copy summary")}</button>
      <button type="button" class="btn btn-outline" id="copySummaryBtn">{T("نسخ الملخص فقط", "Copy summary only")}</button>
      <button type="button" class="btn btn-outline" id="downloadSummaryBtn">{T("تنزيل TXT", "Download TXT")}</button>
    </div>
    <p class="form-status" id="formStatus" role="status" aria-live="polite"></p>
    <div class="summary-box" id="summaryBox" aria-label="ملخص الطلب"></div>
  </form>
</div>'''

contact_body = (
    page_hero("contact", "تواصل وطلب استشارة", "Contact & Consultation", None, "نبدأ من احتياجك الفعلي", "Start with your real requirement",
              "تواصل معنا واطلب استشارة أو عرضًا توضيحيًا", "Get in touch and request a consultation or demo",
              "اختر المنتج أو الخدمة أو الباقة التي تهمك، وأضف وصف احتياجك لتحضير ملخص طلب واضح. صراحةً: النموذج يولّد الملخص محليًا ولا يرسله إلى خادم تلقائيًا.",
              "Choose the product, service, or package you care about and describe your need to prepare a clear request summary. Honestly: the form generates the summary locally and does not transmit it to a server.")
    + section("طلب استشارة", "Request a consultation", "جهّز ملخص طلبك في دقيقة", "Prepare your request summary in a minute", "", "", f'<div class="contact-layout">{contact_info}{contact_form}</div>', center=False)
    + privacy_block
    + section("أسئلة قبل التواصل", "Before you contact us", "إجابات سريعة عن الجاهزية والتسعير", "Quick answers on readiness and pricing", "", "", slot("faqs", limit=4))
)
PAGES.append(dict(key="contact", file="contact.html",
    ta="تواصل معنا واطلب استشارة أو عرضًا توضيحيًا | عصب سوفت ASAB SOFT",
    te="Contact ASAB SOFT — Consultation & Demo Requests | ASAB SOFT",
    da="اطلب استشارة في الذكاء الاصطناعي أو أتمتة الأعمال أو تطوير البرمجيات، أو اطلب عرضًا لمنصة العقارات العاملة. نموذج استشارة خاص وآمن يعمل محليًا في متصفحك.",
    de="Request a consultation in AI, business automation, or custom software, or ask for a real estate platform walkthrough. Private consultation summary generated locally in your browser.",
    body=contact_body))


def build():
    jobs_out = subprocess.check_output(
        ["node", os.path.join(ROOT, "scripts/prerender.js")],
        input=json.dumps(JOBS, ensure_ascii=False).encode("utf-8"),
        cwd=ROOT,
    ).decode("utf-8")
    rendered = json.loads(jobs_out)

    for p in PAGES:
        h = head_html(p["key"], BASE + page_url(p["key"]), p["ta"], p["te"], p["da"], p["de"])
        b = header_html(p["key"]).replace('data-title-ar="" data-title-en="" data-desc-ar="" data-desc-en=""',
            f'data-title-ar="{esc(p["ta"])}" data-title-en="{esc(p["te"])}" data-desc-ar="{esc(p["da"])}" data-desc-en="{esc(p["de"])}"')
        main = f'<main id="mainContent">{p["body"]}</main>'
        html_out = h + b + main + footer_html()
        for k, v in rendered.items():
            html_out = html_out.replace("@@" + k + "@@", v)
        html_out = re.sub(r'href="index\.html', 'href="/', html_out)
        html_out = re.sub(r'href="(about|ai-agents|automation|software|industries|catalog|contact)\.html', r'href="/', html_out)
        html_out = html_out.replace('src="assets/', 'src="/assets/').replace('href="assets/', 'href="/assets/')
        if "@@" in html_out:
            raise RuntimeError("Unreplaced token in " + p["file"])
        if ".html" in html_out.replace("index.html", "").replace("sitemap", ""):
            import sys
            for m in re.finditer(r'.{0,40}\.html.{0,20}', html_out):
                print("HTML URL REF in", p["file"], m.group(0), file=sys.stderr)
        out_path = os.path.join(ROOT, p["file"])
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(html_out)
        print("wrote", p["file"], len(html_out))

    today = datetime.date.today().isoformat()
    urls = []
    for p in PAGES:
        loc = BASE + page_url(p["key"])
        pr = "1.0" if p["key"] == "home" else "0.8"
        urls.append(f"  <url><loc>{loc}</loc><lastmod>{today}</lastmod><changefreq>monthly</changefreq><priority>{pr}</priority></url>")
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(urls) + "\n</urlset>\n"
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(sitemap)
    with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8") as f:
        f.write("User-agent: *\nAllow: /\n\nSitemap: " + BASE + "/sitemap.xml\n")
    print("wrote sitemap.xml and robots.txt")


if __name__ == "__main__":
    build()
