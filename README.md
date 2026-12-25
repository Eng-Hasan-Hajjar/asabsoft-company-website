# ASAB SOFT AI & Automation — Multi-Page Corporate Website

Static, bilingual (Arabic RTL / English LTR), multi-page corporate website for **ASAB SOFT AI** at **https://asabsoft.ai**.

## Pages

| File | Page |
|---|---|
| `index.html` | Home (الرئيسية) |
| `about.html` | About the company (من نحن) |
| `ai-agents.html` | AI agents & intelligent assistants (الوكلاء الأذكياء والمساعدات) |
| `automation.html` | Business process automation (أتمتة الأعمال) |
| `software.html` | Software & digital products (البرمجيات والمنتجات الرقمية) |
| `industries.html` | Industry solutions (حلول القطاعات) |
| `catalog.html` | Product catalog (48 items) & 6 indicative packages (الكتالوج والباقات) |
| `contact.html` | Contact & consultation requests (تواصل وطلب استشارة) |

Also included: `sitemap.xml`, `robots.txt`, `assets/img/og-cover.png`, SVG logo and favicon.

## Clean public URLs and Nginx

Canonical public URLs (the internal `.html` files remain on disk and are served directly by `try_files` without changing the browser URL):

- `/` (serves `index.html` in place — `/index.html` externally returns `301` to `/`)
- `/about`, `/ai-agents`, `/automation`, `/software`, `/industries`, `/catalog`, `/contact`

Legacy `/{slug}.html` and trailing-slash `/{slug}/` URLs return `301` to the clean URL while preserving query strings (fragments are preserved by browsers). Unknown routes return HTTP 404. The exact production vhost is versioned at `deploy/asabsoft.ai.conf` (installed at `/etc/nginx/sites-enabled/asabsoft.ai.conf` for `asabsoft.ai` only; never modify other vhosts). If CloudPanel regenerates this site vhost from its panel UI later, re-apply the clean-URL and security-header settings from `deploy/asabsoft.ai.conf`.

## Security headers

- `Content-Security-Policy`: `script-src 'self'` (all executable JS is local external files, including `assets/js/boot.js`), `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`, `form-action 'self'`, Google Fonts hosts for `style-src`/`font-src`. Inline styles are allowed for layout styling, while inline scripts and event handlers are blocked.
- `Strict-Transport-Security: max-age=31536000` (deliberately **no** `includeSubDomains` and **no** `preload`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` disabling camera/mic/geolocation/payment/USB.
- Dotfiles (except `.well-known`), `.git`, `.env`, backups/archives, scripts, and development artifacts return 404; `autoindex off`.
- DOM rendering escapes catalog strings and renders user chat input via `textContent`; URL parameters are allowlist-validated.

## Motion, hero, and future agent seam

- Motion is CSS transforms/opacity + one shared `IntersectionObserver` and rAF-throttled parallax. Elements are hidden for scroll-reveal **only after** JS adds `html.motion-ready`; if JS fails, is disabled, or `prefers-reduced-motion: reduce` applies, all content stays visible and animation-free.
- Hero neural core (`#coreCanvas`) uses 3D projection on 2D Canvas: depth-sorted nodes, orbital satellites, data pulses, pointer-eased rotation, and click ripples. It stops `requestAnimationFrame` completely when offscreen or when the document is hidden, caps DPR, and drops to ~30fps on low-core/mobile devices.
- `AgentBridge` in `site.js` is the integration seam for a future verified corporate agent: default `mode: "local-simulation"`. Switching to `live-proxy` only permits a same-origin backend proxy endpoint (`new URL(endpoint, location.origin).origin === location.origin`), never an external unverified service, and never stores secret API keys in client JS.

## Architecture

No Laravel, React, build runtime dependency, or backend service is required on the server. It is pure HTML, CSS, and vanilla JavaScript.

- **Shared CSS:** `assets/css/site.css` — design tokens matching the live cyan/purple identity (`#05070D`, `#22D3EE`, `#8B5CF6`), dark/light themes, RTL/LTR layout, responsive breakpoints down to 320px, and `prefers-reduced-motion` support.
- **Shared data:** `assets/js/data.js` (`window.ASAB_DATA`) holds the single source of truth for the 48 catalog items, 6 packages, categories, agent roles, sectors, icons, FAQs, and workflow scenarios. The catalog is **never duplicated** into HTML pages.
- **Shared renderers:** `assets/js/renderers.js` — pure HTML builders used both by the pre-render step and the browser for language switches and catalog filters.
- **Pre-paint boot script:** `assets/js/boot.js` (external, non-deferred) applies saved language/dir and theme before paint to avoid flash and keep CSP `script-src 'self'` strict.
- **Shared controller:** `assets/js/site.js` — language/RTL switching (`localStorage["asab-lang"]`, plus `?lang=en` URL support), theme persistence (`localStorage["asab-theme"]`), mobile menu accessibility, catalog search/filters/sort/load-more/detail modal, workflow tabs, local assistant simulation, and local consultation summary generation.
- **Pre-rendered static HTML:** Pages are generated with Arabic content already rendered in HTML for SEO and no-JS navigation. Header, footer, and page shells are generated from one template in `scripts/build.py`.

To regenerate pages after changing shared templates or `renderers.js`:

```bash
python scripts/build.py
```

The script runs `scripts/prerender.js` via Node once at build time and writes the 8 HTML files, `sitemap.xml`, and `robots.txt`. No Node packages are needed for the build.

## Honest readiness statuses

Four explicit statuses are used across pages and catalog filters:

- **Verified working product (`verified`):** the ASAB SOFT Real Estate & Contracting platform at `https://realestate.asabsoft.ai` (separate Laravel system; never modified by this static site).
- **Available for demonstration (`demo`):** prior assets/scenarios that can be demonstrated (`AS-007`, `AS-043`), with explicit notes that customization or rights/production review is still required.
- **Solution requiring customization (`custom`):** 32 catalog items (`خدمة قابلة للبيع الآن` scoped delivery, `تخصيص متوسط`, `مشروع مخصص`).
- **Planned or unfinished service (`planned`):** 14 catalog items (`تطوير قطاعي`, `تطوير متخصص`, `تطوير متقدم`, `تكامل يحتاج تحققاً` including WhatsApp integration, and training asset `AS-044`).

Additional rules enforced in content:

- Never claims all 48 catalog items are finished products.
- Prices (SAR) and durations are labeled indicative and non-binding; durations are never guaranteed timelines.
- WhatsApp integration is explicitly marked as not verified/fully operational until official channel and provider checks pass; chat demos are labeled local browser simulations.
- No invented client counts, certifications, commercial licenses, testimonials, phone numbers, emails, or WhatsApp numbers. Direct phone/email/WhatsApp contacts are omitted because `SITE_CONFIG` on the live site had them unapproved/empty. Only verified URLs are published.

## SEO & performance

- Per-page Arabic/English titles, descriptions, canonical URLs, `hreflang` (`ar`, `en`, `x-default`), Open Graph and Twitter tags, `robots` meta, and JSON-LD (`Organization`, `WebSite`, `WebPage`, `BreadcrumbList` — no fake ratings, addresses, or contact points).
- Shared CSS/JS cached with version query strings; zero external Three.js/GSAP scripts (interactive hero core is a lightweight dependency-free Canvas animation paused offscreen and disabled under reduced motion).

## Deployment

Static deployment to `/home/asabsoft/htdocs/asabsoft.ai` on the VPS (CloudPanel site user `asabsoft`), restricted to public web files only: `*.html`, `assets/`, `sitemap.xml`, `robots.txt` (plus preserving `.well-known`). Always create a timestamped backup of the existing document root before syncing, and verify ownership `asabsoft:asabsoft` after copying.
