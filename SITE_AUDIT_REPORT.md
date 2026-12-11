# Website Audit & Gallery Migration Architecture Report

**Target Workspace:** `c:\Users\massa\OneDrive\Desktop\My Site`  
**Audit Mode:** Strictly Read-Only (Zero existing site files modified, renamed, or deleted)  
**Deliverable:** Standalone Audit & Gallery Migration Recommendation Report (`SITE_AUDIT_REPORT.md`)

---

## 1. Executive Summary & Site Inventory

### 1.1 Overview & Readiness Verdict

`c:\Users\massa\OneDrive\Desktop\My Site` is an **11-file**, zero-dependency static HTML5, CSS3, and Vanilla ES6+ portfolio website for **Clara Mercer** (2D fine artist specializing in copperplate intaglio printmaking, lithography, and drawings), paired with an isolated **BFA Portfolio Review** academic submission dossier (`bfa.html`). The entire site occupies **537,867 bytes** (~525.3 KiB) across four directories (`css/`, `images/`, `images/bfa/`, `js/`, `js/data/`), with **zero** `.git` repository, **zero** package/build tooling (`package.json`, Eleventy, Astro, Vite), and **zero** hosting, security header, or SEO configuration files (`_headers`, `netlify.toml`, `vercel.json`, `.htaccess`, `robots.txt`, `sitemap.xml`, `favicon.ico`, `404.html`).

Visually and conceptually, the portfolio has a standout curatorial identity: a five-tone warm archival palette, thoughtful three-register typography, reduced-motion support, zero third-party JavaScript trackers or cookies, and clean separation of external links (`rel="noopener noreferrer"`). **However, the site is NOT ready for public launch or formal BFA academic review submission in its current state.**

**Top P0 / P1 Priorities:**
- **P0 — Fix Live Broken SVG XML (`&` Characters):** Four generated `data:image/svg+xml` assets (`work-01` detail view in `js/data/artworks.js:154` and `fnd-02`, `fnd-03`, `fnd-04` in `js/data/bfa-works.js:95, 106, 117`) interpolate unescaped `&` into XML `<text>` nodes, producing malformed SVG documents that fail to render.
- **P0 — Remediate Critical WCAG 2.1 / 2.2 AA Accessibility Failures:** Zero `:focus`/`:focus-visible` styles in `css/styles.css`, non-keyboard-activatable `role="button"` cards (`index.html`, `js/main.js`), closed dialogs/drawers and `.sidebar-latent` remaining keyboard-tabbable without focus trapping or `inert`/`visibility: hidden`, missing skip links, hidden mobile `<h1>`, undersized mobile touch targets (`28 × 22.5 px`), and failing color contrast on `Work 02`/`Work 06`, `Work 05`/`Work 09`, `.colophon-note`, lightbox hints, and BFA labels (**2.22:1–4.48:1** vs. 4.5:1 minimum).
- **P0 — Resolve BFA Academic Dossier Spec Violations:** `js/data/bfa-works.js:77-86` (`fnd-01`) ships placeholder copy (`title: "Bla"`, `courseTitle: "Painting 101"`), mismatches square `"20\" × 20\""` metadata against an `824 × 1024 px` portrait JPEG (`images/bfa/fnd-01.jpg`) that fails the `1920px` longest-side specification stated at `bfa.html:65`, and binds `data:image/svg+xml` URLs to a top-level `<a target="_blank">` link (`bfa.html:73`, `js/main.js:633`) blocked by modern browsers.
- **P1 — Eliminate XSS-Prone `innerHTML` Templating & Data/Chrome Duplication:** `js/main.js` uses raw template-literal `innerHTML` with an incomplete `escapeAttr()` helper (`js/main.js:703-706`), `index.html:103-225` duplicates and diverges from `js/data/artworks.js:132-267`, navigation/lightbox chrome is duplicated across pages, `css/styles.css` carries `77` `!important` declarations, `.memory-surface` hides all content at `opacity: 0` until JS executes, Google Fonts leaks visitor IPs without notice, and `12` inline `style="..."` usages block a strict `style-src 'self'` Content Security Policy.

---

### 1.2 Complete File Inventory (Read-Only Baseline)

| File Path (Relative to Site Root) | Size (Bytes) | Lines | Role & Technology |
|---|---:|---:|---|
| `index.html` | 25,677 | 287 | Landing page ("Book Cover" hero, 5 hard-coded curated works, latent desktop sidebar, `#artworkLightbox`) |
| `gallery.html` | 6,597 | 156 | Filterable masonry archive (`#seriesFilterPills`, `#yearFilterPills`, `#masonryGallery`, `#artworkLightbox`) |
| `bio.html` | 6,283 | 111 | Essay & Artist Statement + Biography (`main .editorial-spread-container`) |
| `cv.html` | 8,944 | 203 | Curriculum Vitae typographic ledger (Education, Group Exhibitions, commented future templates) |
| `contact.html` | 5,124 | 116 | Contact ledger (`studio@claramercer.com`, clipboard copy button, `mailto:`, external links) |
| `bfa.html` | 4,284 | 86 | Isolated academic BFA Portfolio Review ledger (`#bfaFoundationWorks`, `#bfaAdvancedWorks`, `#bfaCaptureModal`) |
| `css/styles.css` | 48,237 | 2,198 | Shared Vanilla CSS3 stylesheet (tokens, atmospheric layers, masonry, lightbox, BFA rubric, breakpoints) |
| `js/main.js` | 26,360 | 708 | Shared Vanilla ES6+ IIFE (`IntersectionObserver`, mobile drawer, atmosphere, masonry, filters, lightbox, clipboard, BFA modal) |
| `js/data/artworks.js` | 21,274 | 356 | Global `window.ARTWORKS` (9 works) + `createPrintSVG()` & `createDetailSVG()` inline SVG generators |
| `js/data/bfa-works.js` | 14,639 | 279 | Global `window.BFA_DATA` (6 foundation + 12 advanced works) + `createBfaCaptureSVG()` inline SVG generator |
| `images/bfa/fnd-01.jpg` | 370,448 | — (binary) | Sole raster image on disk (`824 × 1024 px` 24bpp RGB JPEG, referenced at `js/data/bfa-works.js:84`) |
| **Total (11 Files)** | **537,867** | **4,500** (text) | **Zero build/git/server configs; 100% static client-side codebase** |

**External Runtime Dependencies & Routing:**
- **Google Fonts:** All 6 HTML files (`index.html:10-12`, `bfa.html:10-12`, `bio.html:10-12`, `contact.html:10-12`, `cv.html:10-12`, `gallery.html:10-12`) preconnect to `https://fonts.googleapis.com` and `https://fonts.gstatic.com` and load `Cormorant Garamond`, `Inter`, and `JetBrains Mono` with `display=swap`.
- **Navigation & Layout:** Five editorial pages share a fixed `260px` desktop sidebar (`.site-sidebar`, initially latent on `index.html:52`) and mobile header/drawer (`.mobile-header`, `.mobile-nav-drawer`). `bfa.html:16` uses an isolated academic layout (`body.bfa-isolated-body`) with section anchor links (`#sectionFoundation`, `#sectionAdvanced`) and a return link to `index.html`.

---

## 2. Deep-Dive Site Audit Across All 4 Dimensions

This section consolidates findings across **Security**, **Compliance**, **Design/UX/Accessibility**, and **Overall Site Quality** into the five evaluation tiers, with verified file paths and line/element citations.

### 2.1 Great (Standout Strengths to Preserve)

1. **Cohesive Curatorial Visual Identity & Token Foundation (`css/styles.css:12-58`)**  
   Defines a disciplined five-tone archival palette (`#0A0908` Obsidian Black, `#22333B` Prussian Slate, `#EAE0D5` Archival Warm Cream, `#C6AC8F` Warm Ochre Sand, `#5E503F` Bistre Walnut) alongside semantic typography registers (`Cormorant Garamond` serif display/marginalia, `Inter` UI copy, `JetBrains Mono` archival tags) and custom motion easing (`--ease-memory`).
2. **High-Contrast Core Editorial Reading Surfaces (`css/styles.css:26-30, 1464-1621`)**  
   Default reading surfaces (`bio.html`, `cv.html`, `gallery.html`, `contact.html`) pair `#0A0908` ink on `#EAE0D5` paper for **15.27:1** contrast (WCAG AAA), while secondary `#5E503F` on `#EAE0D5` (**5.98:1**), `#DFD5C8` (**5.38:1**), and `#F4EDE5` (**6.71:1**) passes WCAG AA comfortably.
3. **Reduced-Motion Accessibility Support (`css/styles.css:153-169`)**  
   `@media (prefers-reduced-motion: reduce)` collapses transitions and animations (`0.01ms`) and overrides `.memory-surface`, `.curated-work-figure`, and `.masonry-card` blur, opacity, and transform so content renders immediately without motion.
4. **Zero Third-Party JS/Trackers & Clean Static Threat Surface (`css/styles.css:4`, `js/main.js:4`, all 6 `.html` files)**  
   Zero external JS/CSS frameworks, zero analytics/tracking beacons, zero cookies, zero `localStorage`/`sessionStorage`, zero `<form>` endpoints, zero inline `<script>` or `on*=` attributes, zero `javascript:` URIs, and zero `eval()`, `new Function()`, `document.write()`, `outerHTML`, or `insertAdjacentHTML()` calls.
5. **Consistent `rel="noopener noreferrer"` on New-Tab Links (`bfa.html:73`, `contact.html:104-105`)**  
   All three `target="_blank"` links guard against reverse-tabnabbing (`window.opener` exposure).
6. **Clean Repository & Binary Image EXIF Hygiene (Site Root; `images/bfa/fnd-01.jpg`)**  
   No `.git`, `.env`, `.DS_Store`, `Thumbs.db`, or backup artifacts exist on disk. Byte-level JPEG marker inspection of `images/bfa/fnd-01.jpg` confirms only standard JFIF (`0xFFE0`), quantization/Huffman/SOF headers, and a `Google Inc. 2016` sRGB ICC profile (`0xFFE2` / tag `0x8773`)—zero GPS coordinates, camera serial numbers, or personal author EXIF tags.
7. **Resilient Core JS Fallbacks & Descriptive Image Alt Text (`js/main.js:17-18, 66-69, 573-598`; `contact.html:88`)**  
   `'use strict'` IIFE isolation; graceful `IntersectionObserver` feature fallback revealing `.memory-surface` elements; `navigator.clipboard.writeText` wrapped in `try/catch` with fallback; polite live region (`aria-live="polite"`) for clipboard status; and descriptive `alt` text on gallery/BFA records (`js/data/artworks.js:150, 177...`, `js/data/bfa-works.js:85, 96...`).
8. **Dynamic Viewport Units & Dual-Layer Atmospheric Crossfade (`css/styles.css:97-137, 237-248, 371-427, 1089-1125, 2094-2140`, `js/main.js:198-216`)**  
   Pairs `100vh` with `100dvh` across nearly all full-height containers (preventing mobile URL-bar clipping) and alternates `.gradient-layer-a` / `.gradient-layer-b` opacity to prevent jarring background snaps during scroll.

---

### 2.2 Good (Solid Implementations with Minor Polish Needed)

1. **Consistent Document Baseline & Font Preconnects (`index.html:1-15`, `bfa.html:1-15`, `bio.html:1-15`, `contact.html:1-15`, `cv.html:1-15`, `gallery.html:1-15`)**  
   Every page includes `<!DOCTYPE html>`, `<html lang="en">`, `<meta charset="UTF-8">`, non-zoom-blocking `<meta name="viewport" content="width=device-width, initial-scale=1.0">`, unique `<title>`, unique `<meta name="description">`, and `preconnect` hints with `display=swap` to avoid FOIT.
2. **Fluid Editorial Typography & Measure (`css/styles.css:461, 472, 626, 899, 1466, 1471, 1479-1480, 1655`)**  
   Uses `clamp()` scaling and constrains prose in `.editorial-spread-container` to `max-width: 780px` with `line-height: 1.76`.
3. **Cover Image Dimensions & Below-the-Fold Lazy Loading (`index.html:88, 106, 131, 156, 181, 206`, `js/main.js:353, 667`)**  
   The above-the-fold book cover image omits `loading="lazy"` and declares `width="800" height="580"`, while downstream cards apply `loading="lazy"`.
4. **Lightbox Keyboard Shortcuts & Mobile Touch Swipe (`js/main.js:422-452`)**  
   Supports `Escape`, `ArrowLeft`, `ArrowRight`, numeric keys `1`–`4` for multi-view switching, and horizontal touch swipes (`50px` threshold) inside `#artworkLightbox`.
5. **BFA Rubric Structural Isolation & Jump Navigation (`bfa.html:16-68`, `css/styles.css:1766-1983`)**  
   Cleanly separates Foundation (`#sectionFoundation`, 6 works) and Advanced (`#sectionAdvanced`, 12 works) sections from the commercial portfolio, with clear section jumps and `← Back to Home`.
6. **HTTPS-Only Outbound References & Safe `.textContent` Sinks (`index.html:10-12`, `contact.html:104-105`, `js/main.js:531-537, 587, 595, 634`)**  
   Zero mixed-content `http://` links; lightbox metadata fields, clipboard feedback, and BFA modal caption updates use `.textContent`.
7. **Progressive Cross-Document View Transitions (`css/styles.css:7-9`)**  
   `@view-transition { navigation: auto; }` smoothly enhances page transitions in supporting browsers without breaking non-supporting engines.

---

### 2.3 Needs Work (Material Issues Across Security, Accessibility, Design & Quality)

1. **Four Live Broken Inline SVG Data URIs Due to Unescaped `&` (`js/data/artworks.js:126, 154`; `js/data/bfa-works.js:66, 95, 106, 117`)**  
   `createDetailSVG()` (`artworks.js:126`) and `createBfaCaptureSVG()` (`bfa-works.js:66`) interpolate `${title}` and `${detailType}` directly into XML `<text>` elements without XML entity escaping. Four records contain raw `&` characters, producing invalid XML inside `data:image/svg+xml`:
   - `work-01` detail view (`artworks.js:154`): `"Plate Mark & Fiber Detail"`
   - `fnd-02` (`bfa-works.js:95`): `"Atmospheric Perspective & Massing"`
   - `fnd-03` (`bfa-works.js:106`): `"Linear Mark & Texture Matrix"`
   - `fnd-04` (`bfa-works.js:117`): `"Chiaroscuro Drapery & Folds"`
2. **WCAG 2.1 AA Color Contrast Failures Across Dynamic Themes, Micro-Text & BFA Labels**  
   Computed sRGB relative-luminance ratios fail the `4.5:1` normal-text threshold in multiple contexts:
   - **Work 02 (`Ghost of a Portrait (M.V.)`, `js/data/artworks.js:170-172`) & Work 06 (`Unopened Letters`, `artworks.js:278-280`)** (`bgColor: #5E503F`, gradient center `#75644E`, `textColor: "light"`):
     - Primary `#EAE0D5` on `#75644E` = **4.37:1** (fails 4.5:1 on curated text & sidebar links).
     - Muted `#C6AC8F` on `#5E503F` (`css/styles.css:684, 690, 782, 786`) = **3.60:1**, and on `#75644E` = **2.63:1** (fails 4.5:1 across specs, catalog tags, sidebar subtitle/links, and lightbox spec labels/badges).
     - `.colophon-note` (`#C6AC8F` at `opacity: 0.8`, `css/styles.css:807-810`) = **2.89:1** on `#5E503F` and **2.22:1** on `#75644E`.
   - **Work 05 (`Threshold`, `artworks.js:251-253`) & Work 09 (`Lineage Study`, `artworks.js:344-346`)** (`bgColor: #C6AC8F`, gradient edge `#A88F72`, `textColor: "dark"`):
     - Muted `#5E503F` on `#C6AC8F` (`css/styles.css:729, 735, 839, 843`) = **3.60:1**, and on `#A88F72` = **2.54:1** (fails 4.5:1 on specs, tags, sidebar links, and lightbox labels).
   - **Default Light Sidebar `.colophon-note` (`css/styles.css:860-863`)**: `#5E503F` at `opacity: 0.85` on `#EAE0D5` = **4.28:1** (fails 4.5:1 at `0.68rem`).
   - **Lightbox Bottom Hint (`index.html:277`, `gallery.html:146`)**: inline `style="opacity: 0.6;"` drops contrast to **3.27:1** on Work 02/06 (`#5E503F`) and **3.98:1** on Work 05/09 (`#C6AC8F`).
   - **BFA Rubric Labels & Footer (`css/styles.css:1971`, `bfa.html:62`)**: `.bfa-field-label` (`#777777` on `#FFFFFF`) = **4.48:1**, and `bfa.html:62` footer (`#777777` on `#FAFAFA`) = **4.29:1** (both fail 4.5:1).
3. **Faux-Bold Font Weight Mismatch, Sub-12px Micro-Type & SVG Font Fallbacks (`index.html:12`, `css/styles.css`)**  
   - All 6 HTML `<head>` blocks only load `JetBrains Mono:wght@400` and `Inter:wght@400;500`, yet `css/styles.css` specifies `font-weight: 500` or `600` on `JetBrains Mono` in 18+ rules (e.g., `:455, 686, 691, 704, 731, 736, 749, 1049, 1062, 1188, 1290, 1302, 1338, 1362, 1373, 1410, 1595`), triggering browser faux-bold synthesis.
   - Micro-text sizes drop well below 12px: `.lightbox-marginalia-quote::before` (`0.62rem` / ~9.9px at `:1260`), `.curated-marginalia-box::before` (`0.65rem` at `:657`), `.bfa-zoom-hint` (`0.65rem` at `:1940`), `.colophon-note` (`0.68rem` at `:361`), and `.lightbox-spec-label` (`0.68rem` at `:1237`).
   - Inline SVG `<text>` nodes (`index.html:88-206`, `js/data/artworks.js:98-100, 126`, `js/data/bfa-works.js:65-66`) specify `'Cormorant Garamond'` and `'JetBrains Mono'`, which cannot load inside isolated `<img src="data:image/svg+xml...">` documents and silently fall back to system fonts.
4. **Tablet Breakpoint Crush (`769px–1024px`) & Masonry Resize Flicker (`css/styles.css:887, 2080-2116`; `js/main.js:310-377`)**  
   - `.site-sidebar` (`260px`) stays visible down to `769px`, `.gallery-page-container` retains `48px` horizontal padding (`css/styles.css:887`), and `js/main.js:310` keeps 2 masonry columns above `768px`. At `769px`, two columns share `~413px`, squeezing each card to `~188px` outer width (`~140px` inner text).
   - `js/main.js:370-377` re-renders `#masonryGallery.innerHTML` on every debounced `resize` event—even when column count (`1` vs. `2`) is unchanged (e.g., mobile URL-bar height shifts)—stripping `.is-surfaced` and forcing blur-fade replay.
5. **Mobile/Tablet Lightbox Control Overlap & `100vh`-Only BFA Modal (`css/styles.css:1166-1172, 1414-1458, 1990, 2092-2109`)**  
   - At `<= 1024px`, `.lightbox-container` switches to vertical scrolling (`overflow-y: auto`), while `.lightbox-prev-btn` / `.lightbox-next-btn` remain `position: absolute; top: 50%`, overlapping the stage/panel seam and artwork on narrow screens; `.lightbox-views-switcher` (`position: absolute; bottom: 24px`) can overlap artwork inside the `50vh` stage.
   - `.bfa-capture-modal` (`css/styles.css:1990`) sets `height: 100vh` without a `100dvh` fallback.
6. **Book Cover Viewport Overflow & Mobile Header Overlap (`css/styles.css:425-437, 2127-2129`)**  
   - `.book-cover` uses rigid `height: 100dvh` instead of `min-height: 100dvh`, risking vertical overflow/collision on short viewports or 200% browser zoom.
   - At `<= 768px`, `body.is-index .site-main { padding-top: 0; }` (`css/styles.css:2127-2129`) allows the fixed `64px` `.mobile-header` to overlap `.book-cover`.
7. **Undersized Touch Targets (`css/styles.css:312, 399-405`)**  
   `.mobile-nav-toggle` is `width: 28px; padding: 4px;` (~`28 × 22.5 px`) and drawer `.nav-link` has `padding: 2px 0` (~`22 px` tall), failing **WCAG 2.2 SC 2.5.8** (`24 × 24 px` minimum) and standard `44 × 44 px` mobile tap targets.
8. **Missing `width`/`height` Attributes on Artwork Images & Permanent `will-change` (`index.html:106, 131, 156, 181, 206`; `js/main.js:353, 667`; `css/styles.css:225`)**  
   Only `index.html:88` declares `width` and `height`. All 5 curated `index.html` works, all masonry cards, and all BFA rows lack intrinsic `width`/`height` attributes (plus no `onerror` fallback), creating high CLS risk when real photographs replace SVGs. Meanwhile `css/styles.css:225` keeps `will-change: filter, opacity, transform` permanently active on all `.memory-surface` nodes. Also, `index.html:106` marks the first curated work (`work-01`) with `loading="lazy"` even when partially visible on tall screens.
9. **Missing HTTP Security Headers, CSP Hosting Configs & Referrer Policy (All 6 `<head>` blocks; Site Root)**  
   No `_headers`, `netlify.toml`, `vercel.json`, `.htaccess`, `<meta http-equiv="Content-Security-Policy">`, or `<meta name="referrer">` exists to enforce `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` / `frame-ancestors 'none'`, `Referrer-Policy`, `Permissions-Policy`, or `HSTS`.
10. **Third-Party Google Fonts IP Leakage & Missing SRI (`index.html:10-12` and all 5 other HTML `<head>` blocks)**  
    Dynamic loads from `fonts.googleapis.com` / `fonts.gstatic.com` transmit every visitor's IP address and User-Agent to Google on page load without a privacy notice or consent (GDPR/ePrivacy exposure), omit `integrity` / `crossorigin` on the CSS `<link>`, and block a `'self'`-only CSP.
11. **Missing Privacy Notice, SEO/Social Meta, Print Stylesheet & 404 Page (`contact.html:79, 85, 96`; `css/styles.css`; Site Root)**  
    - No `privacy.html` or footer privacy disclosure covering inquiry emails (`studio@claramercer.com`) or font requests.
    - No `<link rel="icon">`, `apple-touch-icon`, `<link rel="canonical">`, Open Graph (`og:*`), Twitter Cards, JSON-LD, `robots.txt`, `sitemap.xml`, or `404.html`.
    - Zero `@media print` rules in `css/styles.css` (important for printing `cv.html` and `bfa.html`).
12. **Gallery Filter UX, URL State & Clipboard Edge Cases (`gallery.html:78-96`; `js/main.js:240-346, 582-599`)**  
    - Filters do not sync with URL query/hash parameters (no shareable filtered views or deep-linked lightbox URLs, no browser-Back modal close), lack an `aria-live` result count announcement, and provide no "Reset Filters" button in the empty state (`js/main.js:301-305`).
    - `initContactClipboard()` (`js/main.js:582-598`) uses deprecated `document.execCommand('copy')` as fallback, leaves `"Copied to memory"` in `#clipboardFeedback` after fade-out, stacks `setTimeout` timers on rapid clicks, and shows `"Email address ready"` even on error.
    - `bfa.html:62-66` omits the `© 2026 Clara Mercer` copyright attribution present on the other 5 pages.

---

### 2.4 Needs to Go (Dead Code, Invalid Markup, Test Artifacts & Broken References)

1. **Test / Placeholder Data & Non-Compliant Image in BFA Submission (`js/data/bfa-works.js:76-86`; `images/bfa/fnd-01.jpg`)**  
   `fnd-01` contains test copy (`title: "Bla"`, `courseTitle: "Painting 101"`, `semester: "Fall 2025"`, `materials: "Oil Paint"`, `dimensions: "20\" × 20\""`), while `images/bfa/fnd-01.jpg` is **824 × 1024 px** (portrait ~4:5, contradicting `"20\" × 20\""` and violating `bfa.html:65`: *"All digital captures recorded at 1920px longest side specification"*).
2. **Broken `"View Full Image ↗"` Link for SVG Data URIs (`bfa.html:73`; `js/main.js:633`; `js/data/bfa-works.js:95-275`)**  
   Assigning `data:image/svg+xml;charset=utf-8,...` to `<a id="bfaModalFullImgBtn" target="_blank">` triggers top-level `data:` navigation blocks in Chromium/Firefox/Safari for 17 of 18 BFA works and violates SVG defense-in-depth outside `<img>`.
3. **Empty `src=""` on Modal `<img>` Elements (`index.html:244`, `gallery.html:113`, `bfa.html:77`)**  
   `<img id="lightboxActiveImg" src="" ...>` and `<img id="bfaModalImg" src="" ...>` fail W3C HTML5 validation (`img[src]` must be non-empty) and can cause spurious requests before JS populates `src`.
4. **Malformed Nested HTML Comments in `cv.html:145-195`**  
   Line `145` opens `<!--`, and lines `148`, `164`, `180` embed `<!-- FUTURE SECTION: ... -->` inside it, triggering a `nested-comment` parse state where `-->` closes the outer comment prematurely and leaks dead scaffolding into the document.
5. **Unused CSS Rules, Dead Tokens & Unused CSS Variable Write (`css/styles.css:19-23, 31-32, 34, 42, 57, 65, 73, 163, 903-909, 1637-1644`; `js/main.js:512`)**  
   - Unused classes: `.marginalia-note` (`:163`), `.page-intro` (`:903-909`), `.contact-intro-statement` (`:1637-1644`).
   - Unused tokens: `--palette-black` (`:19`), `--palette-slate` (`:20`), `--palette-cream` (`:21`), `--palette-sand` (`:22`), `--palette-walnut` (`:23`), `--text-light` (`:31`), `--text-muted-light` (`:32`), `--border-hairline-light` (`:34`), `--link-current` (`:42, 65, 73`), `--ease-morph` (`:57`).
   - `js/main.js:512` writes `modal.style.setProperty('--bg-gradient', work.bgGradient)`, which is never read anywhere in `css/styles.css`.
6. **Unintended Global Function Leak & Dead `featured` Flag (`js/main.js:85, 343-344`; `js/data/artworks.js:8, 142, 169, 196, 223, 250`)**  
   `window.refreshMemoryObserver` is leaked to `window` despite only being called inside the same IIFE (`js/main.js:343-344`). Likewise, `featured: true` is documented (`artworks.js:8`) and set on `work-01`..`work-05`, yet `js/main.js` never reads `work.featured`.
7. **Generic / Unverified External Links (`contact.html:104-105`)**  
   `contact.html:104` links to generic `https://instagram.com` rather than the stated `@claramercer.studio` handle; `contact.html:105` links to `https://printmakersguild.org`, whose ownership/validity must be verified or removed.
8. **Inline `style="..."` Attributes (`index.html:45, 277`, `gallery.html:39, 146`, `bio.html:39`, `cv.html:39`, `contact.html:39, 78, 101, 102`, `bfa.html:62`, `js/main.js:302`)**  
   12 inline `style="..."` attributes mix presentation into markup and prevent adopting a strict `style-src 'self'` CSP.

---

### 2.5 Should Be Redone (Architectural & Structural Redesigns)

1. **Unescaped `innerHTML` Templating & Weak `escapeAttr()` (`js/main.js:250-261, 321-329, 348-366, 543-547, 618, 623, 662-700, 703-706`)**  
   `buildFilterPills()`, `renderMasonryGrid()` / `createMasonryCardHTML()`, `renderLightboxContent()` switcher, and `initBfaPage()` / `createBfaRowHTML()` assemble HTML via raw template-literal interpolation into `.innerHTML`. `escapeAttr()` (`js/main.js:703-706`) only escapes `"` and `'`—omitting `&`, `<`, `>`, and `` ` ``—while body interpolations (`series`, `year`, `work.id`, `work.title`, `work.medium`, `work.dimensions`, `work.marginalia`, `img.label`, `mainImg.src`, and all 6 BFA rubric fields) are unescaped. While benign with local static JS today, migrating to fetched JSON or query parameters would turn every sink into a DOM XSS vulnerability. All dynamic DOM updates should be rebuilt using `document.createElement()`, `.textContent`, `setAttribute()`, and strict URL scheme validation.
2. **Accessibility, Keyboard, Focus, Heading & Dialog Architecture (`index.html`, `gallery.html`, `bio.html`, `cv.html`, `contact.html`, `bfa.html`, `css/styles.css`, `js/main.js`)**  
   - **Zero `:focus`/`:focus-visible` styles** in `css/styles.css` (plus `overflow: hidden` on `.curated-work-figure` at `:584` and `.masonry-card-image-wrap` at `:998` clipping native focus rings).
   - **Non-activatable `role="button"` widgets:** `.curated-work-figure` (`index.html:105, 130, 155, 180, 205`), `.masonry-card` (`js/main.js:351`), and `.bfa-image-column` (`js/main.js:666`) attach `click` listeners only (`js/main.js:333, 388, 628`) with zero `Enter`/`Space` keyboard handlers, and `<article role="button">` strips nested `<h3>` semantics.
   - **Tabbable invisible/closed containers:** `.sidebar-latent` (`css/styles.css:260-263`), `.mobile-nav-drawer` (`:2145-2147`), `#artworkLightbox` (`:1095-1096`), and `#bfaCaptureModal` (`:1998-1999`) hide via `opacity: 0; pointer-events: none` without `visibility: hidden`, `hidden`, or `inert`, leaving hidden links/buttons in keyboard Tab order and the accessibility tree. None of the three `role="dialog" aria-modal="true"` widgets manage focus entry, `Tab`/`Shift+Tab` trapping, or focus return on close (and `.mobile-nav-drawer` lacks `Escape` dismissal and an explicit close button).
   - **Missing mobile `<h1>`, heading skips & skip link:** Sole `<h1>` sits inside `.site-sidebar` (`index.html:54`, `gallery.html:48`, `bio.html:48`, `cv.html:48`, `contact.html:48`), which is `display: none` at `<= 768px` (`css/styles.css:2114-2116`) and `opacity: 0` above the fold on `index.html`. `bio.html:94` jumps from `<h2>` (`:74`) to `<h3>Biography</h3>`; `contact.html:78, 102` use `<p class="mono-tag">` as section headings; `<nav class="filter-bar">` (`gallery.html:78`) misuses `<nav>` for filter controls; `.nav-link.is-active` lacks `aria-current="page"`; `.filter-pill` and `.view-thumb-btn` lack `aria-pressed`; `.mobile-nav-toggle` lacks `aria-controls`; and all 6 pages omit a "Skip to main content" link.
3. **CSS Cascade Debt (`77` `!important` Declarations & Hardcoded BFA Styles) (`css/styles.css:141-168, 680-879, 1767-2074`)**  
   Dynamic theming relies on `77` `!important` overrides across `css/styles.css` (mostly lines `680-879`) instead of clean CSS custom property scoping (`--text-current`, `--muted-current`, `--border-current`). `bfa.html` bypasses the token system entirely with hardcoded `#111111`, `#777777`, `#DDDDDD`, and `#FAFAFA`.
4. **Invisible-Until-JS Content Reveal (`.memory-surface`) (`css/styles.css:218-232`; `js/main.js:64-88`)**  
   Because `.memory-surface` defaults to `opacity: 0; filter: blur(8px)` in base CSS, any JS failure, script blocker, or slow script execution leaves all 5 editorial pages—including the above-the-fold `index.html` hero (`index.html:82-89`)—completely invisible and delays LCP by `1.1s`. Reveal animations should be progressively enhanced (e.g., gated behind an `html.has-js` class set synchronously) and omitted from above-the-fold hero content.
5. **Dual Source of Truth (`index.html` ↔ `js/data/artworks.js`) & Duplicated Page Chrome (`index.html`, `gallery.html`, `bio.html`, `cv.html`, `contact.html`)**  
   - `index.html:103-225` hard-codes 5 works (`work-01`..`work-05`) that are duplicated in `js/data/artworks.js:132-267` with **divergent metadata, alt text, and SVG visuals** (details in Section 4.1).
   - Identical `.mobile-header`, `.mobile-nav-drawer`, and `.site-sidebar` markup is copy-pasted across 5 HTML pages, and the 48-line `#artworkLightbox` modal is duplicated verbatim in `index.html:233-281` and `gallery.html:102-150`.
6. **Synthetic Inline SVG Data-URI Placeholder Architecture (`index.html:88-206`; `js/data/artworks.js:13-130`; `js/data/bfa-works.js:15-71`)**  
   Generating multi-kilobyte `data:image/svg+xml` placeholders inside HTML and JS files bloats bundle size, cannot load web fonts inside `<img>`, fails XML parsing on `&`, and breaks top-level `View Full Image` links. Artworks should be real, EXIF-stripped, width/height-declared raster assets (`.webp`/`.avif`/`.jpg`).

---

## 3. Applicable Compliance Standards & Point-by-Point Assessment

### 3.1 Standards Applicability Determination

Based on what this site is—a **public fine-art portfolio** (`index.html`, `gallery.html`, `bio.html`, `cv.html`, `contact.html`) paired with an **academic university BFA portfolio review dossier** (`bfa.html`) implemented in static HTML5/CSS3/ES6+—the following **seven standards** directly or conditionally apply:

1. **WCAG 2.1 / 2.2 Level AA** *(Directly Applies — public web accessibility & ADA Title II / Section 504 / Section 508 expectations for university academic submissions).*
2. **W3C / WHATWG HTML5 Living Standard & XML 1.0 (SVG Data URIs)** *(Directly Applies — document validity and well-formed XML inside `data:image/svg+xml` payloads).*
3. **WAI-ARIA Authoring Practices Guide (APG 1.2)** *(Directly Applies — governs modal dialogs, navigation drawers, and custom interactive widgets).*
4. **OWASP Top 10 (2021) / OWASP ASVS v4.0.3 (Static/Client-Side Controls) & OWASP CSP / Secure Headers** *(Applies — governs DOM XSS sinks, third-party integrity, and static deployment headers).*
5. **GDPR / UK GDPR (EU 2016/679) & ePrivacy Directive (2002/58/EC)** *(Conditionally Applies if accessible to EU/UK visitors — governs third-party Google Fonts IP transfers, cookies/storage, and inquiry email notices).*
6. **Core Web Vitals & SEO/Metadata Standards** *(Applies — governs LCP, CLS, INP, and search/social indexing readiness).*
7. **Copyright, Font Licensing (SIL OFL 1.1) & University BFA Portfolio Review Rubric (`bfa.html`)** *(Explicitly Applicable — governs attribution, font licensing, and `bfa.html`'s stated academic rubric rules).*

**Major Standards Determined NOT to Apply (and Why):**
- **PCI-DSS:** No e-commerce, checkout, or payment card processing.
- **HIPAA / HITECH:** Not a healthcare covered entity or business associate; zero Protected Health Information.
- **SOX / GLBA:** Personal/academic portfolio, not a publicly traded corporation or financial institution.
- **COPPA:** Not directed at children under 13 and collects no personal data.
- **OWASP API Security Top 10:** Purely static client-side site with zero backend APIs or authentication endpoints.
- **CAN-SPAM Act:** No newsletters, marketing automation, or commercial bulk email (only passive `mailto:` at `contact.html:85`).
- **CCPA / CPRA:** Far below statutory revenue/record thresholds with zero sale/sharing of personal information or tracking scripts (and current zero-tracking posture aligns with data minimization).

---

### 3.2 Point-by-Point Compliance Assessment

#### 1. WCAG 2.1 / 2.2 Level AA

| Criterion | Status | Evidence & Exact File/Line Citations |
|---|---|---|
| **1.1.1 Non-text Content (A)** | **Partial Fail** | `img` tags have `alt`, but `index.html:106, 156` use title-only `alt` vs. descriptive `alt` in `artworks.js:150, 204`; decorative `§` (`css/styles.css:1508`) is properly `aria-hidden="true"` (`bio.html:90`); inline `<svg>` data URIs lack inner `<title>`/`aria-hidden`. |
| **1.3.1 Info & Relationships (A)** | **Fail** | Mobile `<= 768px` hides sole `<h1>` inside `.site-sidebar { display: none; }` (`css/styles.css:2114`, `index.html:54`, `gallery.html:48`, `bio.html:48`, `cv.html:48`, `contact.html:48`); `bio.html:94` uses `<h3>Biography</h3>` as peer to `<h2>` (`:74`); `contact.html:78, 102` use `<p class="mono-tag">` as headings; `<article role="button">` (`js/main.js:351`) strips child `<h3>` semantics. |
| **1.4.3 Contrast (Minimum) (AA)** | **Fail** | Fails `4.5:1` on Work 02/06 (`#EAE0D5` on `#75644E` = **4.37:1**; `#C6AC8F` on `#5E503F` = **3.60:1**, on `#75644E` = **2.63:1**), Work 05/09 (`#5E503F` on `#C6AC8F` = **3.60:1**, on `#A88F72` = **2.54:1**), `.colophon-note` (**4.28:1** light at `css/styles.css:860-863`, **2.22–2.89:1** Work 02 at `:807-810`), Lightbox hint (`index.html:277`, `gallery.html:146` = **3.27–3.98:1**), and BFA labels/footer (`css/styles.css:1971` = **4.48:1**, `bfa.html:62` = **4.29:1**). |
| **1.4.4 / 1.4.10 Resize & Reflow (AA)** | **Needs Work** | `.book-cover` (`css/styles.css:426`) uses fixed `height: 100dvh` (clips on short/zoomed viewports); tablet `769px` crams 2 masonry columns into `~413px` (`js/main.js:310`); `body.is-index .site-main { padding-top: 0; }` (`css/styles.css:2127`) overlaps mobile header. |
| **1.4.11 Non-text Contrast (AA)** | **Partial Fail** | Action buttons use solid `1px` borders (`#0A0908` / `#C6AC8F`), while hairline borders (`rgba(94,80,63,0.22)`) are decorative; custom focus indicators are completely missing. |
| **2.1.1 Keyboard (A)** | **Fail** | `role="button"` on `.curated-work-figure` (`index.html:105-205`), `.masonry-card` (`js/main.js:351`), and `.bfa-image-column` (`js/main.js:666`) bind `click` only (`js/main.js:333, 388, 628`) without `Enter`/`Space` keydown handlers. |
| **2.1.2 No Keyboard Trap (A)** | **Pass (with flaw)** | Users are never trapped, though the inverse defect occurs: `aria-modal="true"` dialogs fail to trap focus inside the open modal. |
| **2.4.1 Bypass Blocks (A)** | **Fail** | Zero "Skip to main content" links across all 6 HTML pages; keyboard users must tab through sidebar/header navigation on every page load. |
| **2.4.2 Page Titled (A)** | **Pass** | Unique, descriptive `<title>` on line 6 of all 6 HTML pages. |
| **2.4.3 Focus Order (A)** | **Fail** | `.sidebar-latent` (`css/styles.css:260`), closed `.mobile-nav-drawer` (`:2145`), closed `#artworkLightbox` (`:1095`), and closed `#bfaCaptureModal` (`:1998`) hide via `opacity: 0; pointer-events: none` without `visibility: hidden`/`inert`, leaving hidden elements in Tab order. |
| **2.4.7 Focus Visible (AA)** | **Fail** | Zero `:focus` or `:focus-visible` rules in `css/styles.css`; `overflow: hidden` on `.curated-work-figure` (`:584`) and `.masonry-card-image-wrap` (`:998`) can clip browser default rings. |
| **2.5.8 Target Size (Minimum) (AA, 2.2)** | **Fail** | `.mobile-nav-toggle` (`css/styles.css:403-404`) measures `~28 × 22.5 px` (<24px height); `.nav-link` (`:312`) measures `~22 px` tall. |
| **2.3.3 Reduced Motion (AAA / Best Practice)** | **Pass** | `@media (prefers-reduced-motion: reduce)` (`css/styles.css:153-169`) disables motion and forces `.memory-surface` visibility. |
| **3.1.1 Language of Page (A)** | **Pass** | `<html lang="en">` on line 2 of all 6 HTML files. |
| **3.2.3 Consistent Navigation (AA)** | **Needs Work** | Consistent across 5 pages, except `.site-sidebar` is latent (`opacity: 0`) above the fold on `index.html:52`, and `bfa.html` is intentionally isolated. |
| **4.1.2 Name, Role, Value (A)** | **Fail** | `.nav-link.is-active` lacks `aria-current="page"`; `.filter-pill` (`js/main.js:250-260`) and `.view-thumb-btn` (`:544`) lack `aria-pressed`; `.mobile-nav-toggle` (`index.html:27`) lacks `aria-controls`; closed dialogs lack `hidden`/`aria-hidden="true"`. |
| **4.1.3 Status Messages (AA)** | **Partial** | `contact.html:88` uses `aria-live="polite"` (Good); `gallery.html` filter changes emit no live result-count announcement. |

#### 2. W3C / WHATWG HTML5 Living Standard & XML 1.0 (SVG Data URIs)

| Requirement | Status | Evidence & Exact File/Line Citations |
|---|---|---|
| **Valid `<!DOCTYPE html>` & `<meta charset="UTF-8">`** | **Pass** | Present at lines 1 and 4 of all 6 HTML pages. |
| **Unique `id` Attributes** | **Pass** | All `id` values are unique within each of the 6 documents. |
| **Non-Empty `img[src]`** | **Fail** | `index.html:244`, `gallery.html:113`, `bfa.html:77` ship `src=""` on `#lightboxActiveImg` and `#bfaModalImg`. |
| **Valid HTML Comments (No Nested Comments)** | **Fail** | `cv.html:145-195` nests `<!-- FUTURE SECTION: ... -->` inside an outer `<!-- ... -->` (`nested-comment` parse error). |
| **Semantic Interactive Controls & `type="button"`** | **Fail** | `<figure role="button">` (`index.html:105-205`), `<article role="button">` (`js/main.js:351`), and `<div role="button">` (`js/main.js:666`) replace native `<button>` elements; existing `<button>` tags (`index.html:27, 92, 123, 237-239`, `contact.html:82`, `bfa.html:74`) omit explicit `type="button"`. |
| **Landmark Regions** | **Needs Work** | `<nav class="filter-bar">` (`gallery.html:78`) misuses `<nav>` for filter buttons; `<footer>` sits inside `<aside>` on 5 pages (`index.html:68`, etc.) and inside `.bfa-container` on `bfa.html:62`. |
| **XML 1.0 Well-Formedness (SVG Data URIs)** | **Fail** | `js/data/artworks.js:126, 154` (`work-01` detail) and `js/data/bfa-works.js:66, 95, 106, 117` (`fnd-02`..`fnd-04`) interpolate raw `&` into XML `<text>` nodes, breaking SVG parsing. |

#### 3. WAI-ARIA Authoring Practices Guide (APG 1.2)

| Pattern | Status | Evidence & Exact File/Line Citations |
|---|---|---|
| **Dialog (Modal) Pattern** (`#artworkLightbox`, `#bfaCaptureModal`, `.mobile-nav-drawer`) | **Fail** | All three declare `role="dialog" aria-modal="true"` (`index.html:35, 234`, `gallery.html:29, 103`, `bfa.html:71`), yet: (1) stay tabbable in DOM without `hidden`/`inert`/`aria-hidden` when closed; (2) do not move focus into the dialog on open; (3) do not trap `Tab`/`Shift+Tab`; (4) do not restore focus to the trigger on close; (5) `.mobile-nav-drawer` lacks `Escape` closing and a close button; (6) `#artworkLightbox` uses `aria-label` instead of `aria-labelledby="lightboxTitle"`. |
| **Button & Toggle Button Pattern** | **Fail** | `role="button"` cards lack `Enter`/`Space` handling (`js/main.js:333, 388, 628`); `.filter-pill` (`js/main.js:250-260`) and `.view-thumb-btn` (`:544`) lack `aria-pressed`; `.mobile-nav-toggle` (`index.html:27`) has `aria-expanded` without `aria-controls`. |

#### 4. OWASP Top 10 (2021) / ASVS v4.0.3 & OWASP CSP / Secure Headers

| Control / Directive | Status | Evidence & Exact File/Line Citations |
|---|---|---|
| **A03:2021 Injection / ASVS V5.3.3 (DOM XSS)** | **Should Be Redone** | `js/main.js:250-261, 321-329, 348-366, 543-547, 618, 623, 662-700` inject unescaped data into `innerHTML`; `escapeAttr()` (`:703-706`) omits `&`, `<`, `>`, `` ` ``; SVG generators (`artworks.js:126`, `bfa-works.js:66`) omit XML escaping. Lightbox `.textContent` (`js/main.js:531-537`) is **Good**. |
| **A05:2021 Security Misconfiguration / ASVS V14.4** | **Needs Work** | Zero HTTP security headers or host configs (`_headers`, `netlify.toml`, `vercel.json`, `.htaccess`), no `<meta name="referrer">`, dead nested comments (`cv.html:145-195`). |
| **A06:2021 Vulnerable & Outdated Components** | **Great** | Zero third-party JS/CSS packages or frameworks (`css/styles.css:4`, `js/main.js:4`). |
| **A08:2021 Software & Data Integrity Failures (SRI)** | **Needs Work** | External Google Fonts stylesheet (`index.html:12` etc.) has no `integrity` or `crossorigin` attribute (best eliminated by self-hosting WOFF2 fonts). |
| **CSP `script-src 'self'` Readiness** | **Great** | Zero inline `<script>`, zero `on*=` attributes, zero `javascript:` URIs across all 6 HTML files and `js/main.js`. |
| **CSP `style-src 'self'` Readiness** | **Needs Work** | Blocked by 12 inline `style="..."` attributes (`index.html:45, 277`, `gallery.html:39, 146`, `bio.html:39`, `cv.html:39`, `contact.html:39, 78, 101-102`, `bfa.html:62`, `js/main.js:302`) and external `fonts.googleapis.com`. |
| **CSP `img-src`, `frame-ancestors` & `target="_blank"`** | **Needs Work / Great** | Current SVG URIs force `img-src 'self' data:`; `bfa.html:73` navigates top-level `<a target="_blank">` to `data:` URIs; no `frame-ancestors 'none'` configured. All `target="_blank"` links properly carry `rel="noopener noreferrer"` (`bfa.html:73`, `contact.html:104-105`, **Great**). |

#### 5. GDPR / UK GDPR (EU 2016/679) & ePrivacy Directive (2002/58/EC)

| Requirement | Status | Evidence & Exact File/Line Citations |
|---|---|---|
| **ePrivacy Art. 5(3) (Cookies & Client Storage)** | **Great** | Zero cookies, zero `localStorage`/`sessionStorage`, zero analytics/tracking scripts. No cookie consent banner required. |
| **GDPR Art. 6 & Art. 13 (Third-Party IP Transfer)** | **Needs Work** | All 6 HTML `<head>` blocks (`lines 10-12`) connect to `fonts.googleapis.com` and `fonts.gstatic.com` on load, transmitting visitor IP/UA to Google without notice or consent. Self-hosting WOFF2 files eliminates this transfer. |
| **GDPR Art. 13 (Privacy Notice for Inquiries)** | **Needs Work** | `contact.html:79, 85, 96` solicits curatorial/commission inquiries via `studio@claramercer.com` without a privacy notice explaining email handling/retention. |
| **GDPR Art. 5(1)(c) (Data Minimization & EXIF)** | **Great** | Zero forms; `images/bfa/fnd-01.jpg` contains zero GPS, camera, or author EXIF tags. |

#### 6. Core Web Vitals & SEO/Metadata Standards

| Factor | Status | Evidence & Exact File/Line Citations |
|---|---|---|
| **LCP (Largest Contentful Paint)** | **Needs Work** | `index.html:82-89` applies `.memory-surface` (`opacity: 0; filter: blur(8px)`) to the above-the-fold hero cover, delaying visual LCP until JS + `1.1s` transition (`css/styles.css:218-232`). `index.html:106` sets `loading="lazy"` on `work-01`. |
| **CLS (Cumulative Layout Shift)** | **Needs Work** | `index.html:106, 131, 156, 181, 206`, `js/main.js:353`, and `js/main.js:667` omit `width`/`height` on `<img>`, risking layout shifts once real raster images replace SVG data URIs. |
| **INP / Main-Thread & GPU Compositing** | **Needs Work** | `js/main.js:370-377` destroys and rebuilds `#masonryGallery` on every `resize` >200ms; `css/styles.css:225` keeps `will-change: filter, opacity, transform` permanently on all `.memory-surface` elements. |
| **SEO, Social & App Metadata** | **Needs Work** | Unique `<title>` and `<meta name="description">` on all 6 pages (Good), but missing `<link rel="icon">`, `<link rel="canonical">`, `og:*`, `twitter:*`, JSON-LD (`VisualArtwork` / `Person`), `robots.txt`, `sitemap.xml`, and `404.html`. |

#### 7. Copyright, Font Licensing (SIL OFL 1.1) & University BFA Portfolio Review Rubric (`bfa.html`)

| Requirement | Status | Evidence & Exact File/Line Citations |
|---|---|---|
| **Copyright Attribution** | **Good (Partial)** | `© 2026 Clara Mercer. Archival Practice.` appears on 5 pages (`index.html:70`, `bio.html:64`, `contact.html:64`, `cv.html:64`, `gallery.html:64`), but is omitted from `bfa.html:62-66`. |
| **Font Licensing (SIL OFL 1.1)** | **Good** | `Cormorant Garamond`, `Inter`, and `JetBrains Mono` are SIL OFL 1.1 licensed; retain `OFL.txt`/license notice when self-hosting under `/fonts/`. |
| **BFA Rubric Structure & Counts (`bfa.html:36-59`)** | **Pass** | Satisfies rubric caps: `6` Foundation works (`bfa-works.js:75-142`) and `12` of `10–15` Advanced works (`:145-278`), each with all 6 required fields (`studentName`, `title`, `courseTitle`, `semester`, `materials`, `dimensions`). |
| **BFA Metadata & 1920px Capture Integrity (`bfa.html:65, 73`)** | **Fail** | `fnd-01` (`bfa-works.js:77-86`) has placeholder copy (`"Bla"`, `"Painting 101"`, `"20\" × 20\""`) paired with `824 × 1024 px` `images/bfa/fnd-01.jpg` (fails `1920px` longest-side spec at `bfa.html:65`); `fnd-02`..`fnd-04` (`:95, 106, 117`) fail XML parsing on `&`; `bfa.html:73` + `js/main.js:633` sends `data:image/svg+xml` to `<a target="_blank">`. |

---

## 4. Static Hard-Coded Galleries Deep Dive & Migration Direction (R2)

### 4.1 Inventory of All 3 Existing Static Hard-Coded Galleries

The site currently implements **three** separate static/JS-coupled gallery systems:

1. **Curated Exhibition Scroll (`index.html:98-228` + `js/main.js:151-227, 387-397` + `js/data/artworks.js:132-267`)**
   - **Markup:** Five hard-coded `<article class="curated-work-item" data-work-id="work-01..05">` blocks (`index.html:103, 128, 153, 178, 203`) alternating `.stagger-reverse` and `.work-theme-dark` / `.work-theme-light`.
   - **Assets & Metadata:** Five inline `data:image/svg+xml` `<img loading="lazy">` strings (`index.html:106, 131, 156, 181, 206`), catalog tags (`ARC-2026-01`, etc.), series labels, specs, and marginalia quotes.
   - **CSS Selectors (`css/styles.css:545-766`):** `.curated-scroll-section`, `.curated-works-wrapper`, `.curated-work-item`, `.work-theme-dark`, `.work-theme-light`, `.curated-work-figure`, `.curated-marginalia-box`, `.view-detail-btn`.
   - **JS Coupling:** `initIndexCuratedScroll()` (`js/main.js:151-196`) observes `data-work-id` and calls `applyAtmosphere()` (`:198-227`) using `bgColor`/`bgGradient`/`textColor` from `window.ARTWORKS`; `initLightbox()` (`:387-397`) opens `#artworkLightbox` (`index.html:234-281`) from `window.ARTWORKS` when clicking `.curated-work-figure` or `.view-detail-btn`.

2. **Full Works Masonry Archive (`gallery.html:77-150` + `js/data/artworks.js:132-356` + `js/main.js:232-560`)**
   - **Data Source:** Hard-coded ES global `window.ARTWORKS` containing `9` works (`work-01`..`work-09`) across `3` series (*Inherited Objects*, *Fading Portraits*, *Kitchen Table Prints*) and `3` years (`2026`, `2025`, `2024`), totaling `14` views (`createPrintSVG` / `createDetailSVG`).
   - **Rendering & Coupling:** `initGallery()`, `buildFilterPills()`, `applyFilters()`, and `renderMasonryGrid()` (`js/main.js:232-366`) inject raw `innerHTML` into `#seriesFilterPills`, `#yearFilterPills`, and `#masonryGallery` (round-robin 2-column desktop / 1-column mobile buckets) and bind clicks to `#artworkLightbox` (`gallery.html:103-150`).
   - **CSS Selectors (`css/styles.css:886-1459`):** `.gallery-page-container`, `.filter-bar`, `.filter-pill`, `.masonry-columns-container`, `.masonry-column`, `.masonry-card`, `.lightbox-modal`.

3. **Academic BFA Portfolio Review Ledger (`bfa.html:36-80` + `js/data/bfa-works.js:73-279` + `js/main.js:605-700`)**
   - **Data Source:** Hard-coded ES global `window.BFA_DATA` with `foundationWorks` (`6` entries, `fnd-01`..`fnd-06`) and `advancedWorks` (`12` entries, `adv-01`..`adv-12`). Only `fnd-01` points to a real file (`images/bfa/fnd-01.jpg`); `17` entries use `createBfaCaptureSVG()`.
   - **Rendering & Coupling:** `initBfaPage()` and `createBfaRowHTML()` (`js/main.js:605-700`) inject raw `innerHTML` into `#bfaFoundationWorks` and `#bfaAdvancedWorks` (6 rubric fields per work) and open `#bfaCaptureModal` (`bfa.html:71-80`).
   - **CSS Selectors (`css/styles.css:1766-2074`):** `.bfa-isolated-body`, `.bfa-rubric-section`, `.bfa-work-row`, `.bfa-image-column`, `.bfa-meta-column`, `.bfa-capture-modal`.

**Verified Dual-Source-of-Truth Data Drift (`index.html` vs. `js/data/artworks.js`):**
Because `work-01`..`work-05` exist both inline in `index.html:103-225` and in `js/data/artworks.js:133-267`, the two copies have already drifted:
- **SVG Artwork Drift:** `index.html:106, 156, 206` embeds simplified SVG paths (`pG_table`, `pG_lin`, `pG_rad`) lacking the crosshatching (`artworks.js:28`), vertical drypoint threads (`:49`), and doorway geometry (`:62-65`) rendered inside `#artworkLightbox` when clicked!
- **Copy & Metadata Drift:** `index.html:106` uses `alt="The Dining Table (Inherited Linen)"` and `index.html:156` omits `(The Cedar Chest)` in the SVG title vs. `artworks.js:150, 203-204`; `index.html:116-117, 141-142, 166-167, 191-192, 216-217` split medium and paper differently and drop plate dimensions (`"(Plate: 14\" × 18\")"`, `"(Full Sheet)"`) present in `artworks.js:139-140, 166-167, 193-194, 220-221, 247-248`.

---

### 4.2 Evaluation of Candidate Migration Directions

| Candidate Direction | Concrete Pros | Concrete Cons & Workspace-Specific Trade-offs |
|---|---|---|
| **Option A: JSON Data Files + Client-Side JS `fetch()`** (`data/artworks.json`, `data/bfa-works.json` loaded at runtime) | Clean data/code separation; non-programmers edit pure JSON; `index.html` can read `featured: true` dynamically without dual hard-coding. | **Breaks completely over `file://`** (local Windows double-click viewing fails browser CORS on `null` origin); degrades SEO, no-JS rendering, LCP, and CLS on `index.html` and `gallery.html`; turns every unescaped `innerHTML` sink in `js/main.js` into a live DOM XSS vector unless rewritten; leaves 5-page sidebar/drawer and 2-page `#artworkLightbox` HTML duplication unsolved. |
| **Option B: Individual Static HTML Pages (Manually Authored)** (`works/<slug>.html` + hand-edited `index.html`, `gallery.html`, `bfa.html`) | Works over `file://` with zero JS; strong SEO and shareable per-artwork URLs. | **Multiplies maintenance duplication**—editing `.site-sidebar` or `.mobile-nav-drawer` already spans 5 files and would grow to 20–30+ files; cannot support instant multi-axis `Series × Year` filtering without duplicating JS/DOM logic or generating combinatorial pages; still requires manual sync with `index.html` and `gallery.html`. |
| **Option C: Build-Time Static Site Generation (JSON Data + Shared Partials → Static HTML, e.g., Eleventy / Astro)** | **Single source of truth** (`data/artworks.json`, `data/bfa-works.json`) compiles `index.html` (`featured: true`), `gallery.html`, `bfa.html`, and optional `/works/<slug>/index.html` pages; **eliminates 6-page chrome & modal duplication** via shared partials; outputs pure static HTML that **works on `file://`**, static hosts, and no-JS browsers; enables automated build-time validation (BFA `<= 6` / `10–15` counts, `>= 1920px` pixel dimension checks, EXIF checks, XML/HTML validation, responsive WebP/AVIF generation); shrinks `js/main.js` to safe progressive enhancement. | Introduces a lightweight local dev/build step (`npm run build` via Node.js), which adds a `package.json` and build directory (`src/` → `dist/`) to a currently zero-tooling folder. |
| **Option D: Headless CMS / External Media Platform** (Sanity, Contentful, Cloudinary CMS) | Web UI for uploading works and managing exhibitions without touching code. | Heavy operational overhead, vendor lock-in, external API latency/availability dependency, and unnecessary cost/complexity for a ~27-work emerging-artist and BFA archive where local file custody is preferred. |
| **Optional Zero-Tooling Phase 1 Bridge** (Only if Node/SSG tooling must be deferred temporarily) | Keeps zero build tools and `file://` compatibility while moving `window.ARTWORKS` / `window.BFA_DATA` to pure-data structures (without SVG generator strings) or `<script type="application/json">` islands and rewriting `js/main.js` with `createElement`/`textContent`. | Still requires keeping `index.html`'s curated cards and 5-page navigation chrome synced manually until a build step (Option C) is introduced. |

---

### 4.3 Clear Single Recommendation: **Option C — Build-Time Static Site Generation (JSON Data + Shared Partials → Static HTML)**

**Why Option C Is the Best Fit for This Site:**
1. **Resolves Both Gallery Drift and Chrome Duplication Together:** `src/data/artworks.json` (`featured: true` flag) feeds both `index.html` and `gallery.html` from one record—eliminating the `index.html`↔`artworks.js` drift—while shared partials (`_includes/head.njk`, `sidebar.njk`, `mobile-drawer.njk`, `lightbox.njk`) eliminate 5-way navigation and 2-way lightbox duplication.
2. **Preserves Universal Deployment (`file://` + Any Static Host):** Because Eleventy (11ty) or Astro emits standard `.html`, `.css`, `.js`, and image files (with relative links if configured), the compiled `dist/` folder opens locally without CORS errors and deploys cleanly to GitHub Pages, Netlify, Cloudflare Pages, or university web servers.
3. **Enforces BFA Rubric & Image Quality at Build Time:** A pre-build/data-validation step can automatically reject placeholder strings, verify Foundation (`<= 6`) and Advanced (`10–15`) counts, assert every referenced image exists on disk, verify `>= 1920px` longest side on BFA captures, strip EXIF metadata, and inject accurate `width` and `height` attributes into `<img>` tags to eliminate CLS.
4. **Simplifies `js/main.js` and Eliminates `innerHTML` XSS:** Gallery cards and BFA rows are pre-rendered into static HTML at build time. `js/main.js` only toggles `hidden` / CSS state on pre-rendered cards (`data-series`, `data-year`), reads structured metadata from a safe `<script type="application/json">` island or `data-*` attributes for `#artworkLightbox`, and syncs URL parameters (`?series=...&year=...&work=...`) without string-interpolated `innerHTML`.

**Conceptual Target Architecture (Report-Only Sketch):**
```text
src/
├── _data/
│   ├── artworks.json        # Single source of truth (featured: true drives index.html)
│   ├── bfaWorks.json        # Foundation (<=6) & Advanced (10–15) rubric records
│   └── site.json            # Artist identity, verified social URLs, nav items
├── _includes/
│   ├── layouts/base.njk     # <head>, skip link, .mobile-header, .mobile-nav-drawer, .site-sidebar
│   └── partials/lightbox.njk
├── pages/                   # index, gallery, bio, cv, contact, bfa, 404, privacy
├── images/                  # Real EXIF-stripped JPG/WebP/AVIF + 1920px BFA captures
├── fonts/                   # Self-hosted WOFF2 (Cormorant Garamond, Inter, JetBrains Mono + OFL.txt)
├── css/styles.css
└── js/main.js               # Progressive enhancement only (filters, lightbox, clipboard, focus trap)
```

**Phased Migration Roadmap:**
1. **Phase 1 — Data Hygiene & Asset Replacement:** Replace `createPrintSVG`/`createDetailSVG`/`createBfaCaptureSVG` and `fnd-01` (`"Bla"`, `824×1024`) with real EXIF-stripped photography (`>= 1920px` for BFA) and clean JSON schemas (`artworks.json`, `bfaWorks.json`), removing `index.html`↔`artworks.js` drift.
2. **Phase 2 — Accessibility, Contrast & Security Hardening:** Remediate all WCAG 2.1/2.2 AA contrast, keyboard, focus-trap, `inert`/`hidden`, and CSP inline-style issues; self-host WOFF2 fonts; replace `innerHTML` builders.
3. **Phase 3 — SSG Adoption (Eleventy / Astro) & Partial Extraction:** Move 6 pages into shared layouts/partials, pre-render `index.html`, `gallery.html`, `bfa.html`, and optional `/works/<slug>/index.html` detail pages, and wire automated image-dimension & schema checks.
4. **Phase 4 — Hosting Headers & Launch Verification:** Add host security header config (`_headers` / `netlify.toml`), `robots.txt`, `sitemap.xml`, `favicon`, `404.html`, and run W3C HTML, Axe/Lighthouse, and keyboard-only audits.

---

## 5. Prioritized Remediation Roadmap

### P0 — Critical Blockers (Fix Before Any Public or Academic Review)
- [ ] **Fix 4 broken SVG XML data URIs** (`js/data/artworks.js:126, 154`; `js/data/bfa-works.js:66, 95, 106, 117`): XML-escape `&`, `<`, `>`, `"`, `'` in SVG generators or replace SVGs with real raster images.
- [ ] **Fix BFA `fnd-01` placeholder data & sub-1920px image** (`js/data/bfa-works.js:77-86`, `images/bfa/fnd-01.jpg`, `bfa.html:65`): Replace `"Bla"` / `"Painting 101"` / `"20\" × 20\""` and `824×1024` JPEG with a verified `1920px` longest-side capture matching recorded dimensions.
- [ ] **Remove broken `data:` top-level full-image link** (`bfa.html:73`, `js/main.js:633`): Point `bfaModalFullImgBtn` only to real hosted image files (`.jpg`/`.webp`), or hide/disable when using non-file URIs.
- [ ] **Fix failing WCAG 2.1 AA contrast ratios** (`js/data/artworks.js:170-172, 251-253, 278-280, 344-346`; `css/styles.css:684, 690, 729, 735, 782, 786, 807-810, 839, 843, 860-863, 1971`; `index.html:277`; `gallery.html:146`; `bfa.html:62`): Adjust Work 02/06 and Work 05/09 background/muted pairs, `.colophon-note`, lightbox hint opacity, and BFA `#777777` labels/footer to achieve `>= 4.5:1`.
- [ ] **Add `:focus-visible`, skip links & keyboard activation**:
  - Add global `:focus-visible` styles in `css/styles.css` (and prevent clipping by `overflow: hidden` at `:584, 998`).
  - Add `"Skip to main content"` links to all 6 HTML pages.
  - Convert `.curated-work-figure` (`index.html:105-205`), `.masonry-card` (`js/main.js:351`), and `.bfa-image-column` (`js/main.js:666`) to native `<button type="button">` triggers (or add `Enter`/`Space` keydown handlers at `js/main.js:333, 388, 628`) and add `type="button"` to existing `<button>` elements.
- [ ] **Fix modal/drawer/latent-sidebar keyboard & ARIA defects** (`css/styles.css:260, 1095, 1998, 2145`; `index.html:27, 35, 234`; `gallery.html:29, 103`; `bfa.html:71`; `js/main.js:93-110, 454-472, 627-659`):
  - Apply `visibility: hidden` + `inert` (or `hidden`) when `.sidebar-latent`, `.mobile-nav-drawer`, `#artworkLightbox`, and `#bfaCaptureModal` are closed.
  - Implement focus entry, `Tab`/`Shift+Tab` trapping, focus restoration on close, `Escape` handling on `.mobile-nav-drawer`, and `aria-labelledby="lightboxTitle"` on `#artworkLightbox`.
  - Add `aria-current="page"` on active nav links, `aria-pressed` on `.filter-pill` / `.view-thumb-btn`, and `aria-controls` on `.mobile-nav-toggle`.
- [ ] **Restore visible `<h1>` on mobile & enlarge touch targets** (`index.html:54`, `gallery.html:48`, `bio.html:48`, `cv.html:48`, `contact.html:48`; `css/styles.css:312, 399-405, 2114`): Ensure every page renders a visible `<h1>` at `<= 768px`, fix `bio.html:94` `<h3>` → `<h2>` and `contact.html:78, 102` `<p>` headings, and enlarge `.mobile-nav-toggle` and mobile `.nav-link` targets to `>= 44 × 44 px`.

### P1 — High-Priority Structural, Security & Performance Fixes
- [ ] **Eliminate unescaped `innerHTML` & incomplete `escapeAttr()`** (`js/main.js:250-261, 321-329, 348-366, 543-547, 618, 623, 662-706`): Refactor dynamic rendering to `document.createElement()` + `.textContent` + strict URL scheme allowlisting (`https:`, relative paths), and remove the global `window.refreshMemoryObserver` leak (`:85`).
- [ ] **Fix HTML validation errors & dead comments**:
  - Remove nested comment markers in `cv.html:145-195`.
  - Remove empty `src=""` on modal `<img>` tags (`index.html:244`, `gallery.html:113`, `bfa.html:77`) and replace `<nav class="filter-bar">` (`gallery.html:78`) with `<section>` or `<div role="region">`.
- [ ] **Remove all 12 inline `style="..."` attributes & add security header config** (`index.html:45, 277`, `gallery.html:39, 146`, `bio.html:39`, `cv.html:39`, `contact.html:39, 78, 101, 102`, `bfa.html:62`, `js/main.js:302`): Move styles to CSS classes and add `_headers` / `netlify.toml` / `vercel.json` with strict `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `frame-ancestors 'none'`, `Referrer-Policy`, and `HSTS`.
- [ ] **Self-host WOFF2 fonts & add `privacy.html`**: Host `Cormorant Garamond`, `Inter`, and `JetBrains Mono` (including weights `500`/`600` if used, or remove faux-bold weights in `css/styles.css`) under `/fonts/` with SIL OFL 1.1 notice, eliminating Google IP transfer and SRI exposure; add a concise privacy notice linked from `contact.html` / footer.
- [ ] **Fix `.memory-surface` progressive enhancement & LCP/CLS** (`css/styles.css:218-232, 425-437, 2127`; `index.html:82-89, 106-206`; `js/main.js:353, 370-377, 667`): Gate `.memory-surface` hiding behind synchronous `html.has-js`, exclude above-the-fold hero elements, remove `loading="lazy"` from `work-01` (`index.html:106`), add `width`/`height` attributes on all artwork `<img>` tags, fix `.book-cover` `min-height: 100dvh` + mobile header offset, fix tablet `769px–1024px` 2-column masonry crush + mobile lightbox arrow overlap, and skip masonry DOM rebuilds when column count has not changed.
- [ ] **Begin Option C migration & CSS refactor**: Consolidate `index.html` + `js/data/artworks.js` + `js/data/bfa-works.js` into single-source JSON + SSG partials (Eleventy/Astro), refactor `77` `!important` overrides (`css/styles.css:680-879`) and unused selectors/tokens (`:19-23, 31-32, 34, 42, 57, 65, 73, 163, 903-909, 1637-1644`), unify `bfa.html` onto semantic tokens, and add `@media print`.

### P2 — Metadata, Verification & Polish
- [ ] **Verify & update external links and copyright** (`contact.html:104-105`, `bfa.html:62-66`): Update Instagram link to the actual `@claramercer.studio` profile URL, verify `printmakersguild.org`, and add `© 2026 Clara Mercer` to `bfa.html`.
- [ ] **Enhance gallery filter UX & clipboard polish** (`gallery.html:78-96`, `js/main.js:240-346, 571-599`): Sync active filters and open lightbox work ID to URL parameters, add an `aria-live` count + "Reset Filters" empty-state button, remove deprecated `execCommand` fallback or guard timer stacking, and raise micro-type sizes (`0.62rem–0.68rem`) to legible floors (`>= 0.75rem`).
- [ ] **Add discoverability & error-handling assets**: Add `favicon.ico` / SVG icon, `<link rel="canonical">`, `og:*` / `twitter:*` social cards, `robots.txt`, `sitemap.xml`, `404.html`, and `onerror` image fallbacks.
