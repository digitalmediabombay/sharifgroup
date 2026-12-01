# Sharif Group Website — Complete Issue Breakdown & Root Cause Analysis

This document explains every issue listed in [sharif_Group_Website1.md](sharif_Group_Website1.md) in **simple, clear language**—separating **real code bugs**, **client content/business updates**, **AI/translation mistakes**, and **untested audit/hardening checks**, along with **why each error happened**.

---

## Quick Classification Legend

- **Real Code / Template Bug:** Something in HTML, JS, CSS, PHP, or CMS logic was broken, missing, or out of sync.
- **Content / Client Update:** Business rules, pricing, dates, or approved copy changed (or needed updating across static files).
- **Translation / Localisation Error:** AI/machine translation or copy-paste left English text or wrong Chinese meanings behind.
- **Audit / Hardening Check (Not a Confirmed Bug):** Passive QA checklist items (e.g., Mainland China network test, Baidu tools, Lighthouse metrics, security headers) that were flagged for testing/verification rather than proven broken.

---

## 1. Priority Engineering Checks

| ID | Issue (What was wrong?) | Type | Why did this happen? (Easy Explanation) | Current Status |
|---|---|---|---|---|
| **SHG-001** | Public test/sample article (`/zh/blog/sample-dominica-artcile/`) with dummy text *"我喜欢运动..."* was still accessible and in sitemap. | **Code / Deployment Cleanup Bug** | A developer/CMS test post was created during testing and never unpublished/deleted or blocked (`410 Gone`) before going live. | Fixed in prior cleanup (`.htaccess` 410 rule + sitemap exclusion). |
| **SHG-004** | Untested whether external fonts, icons, and maps load reliably from Mainland China. | **Audit / Infrastructure Check** | External CDNs (Google Fonts, Cloudflare/amCharts, etc.) can be slow or blocked inside Mainland China; never tested from a China IP. | Requires live Mainland China network test. |
| **SHG-011** | Webinar dates & countdown timers didn't match between the EN/ZH homepage (`9 Dec` vs `25 Nov`) and `/events/` detail page. | **Real Code + Data Sync Bug** | Dates were hardcoded separately in HTML pages and JS countdown scripts instead of coming from one single approved webinar JSON/calendar source. | Fixed in prior webinar sync batch. |
| **SHG-021** | `/sitemap.xml` had a reported XML parser check / needed validation. | **Audit / Code Check** | `sitemap.xml` is dynamically generated/synced via `sitemap.php` and `sitemap-regen.php`; any stray test URL or encoding issue can break strict XML parsers. | Verify live `/sitemap.xml` response in browser/Search Console. |

---

## 2. Functional Behaviour (Website Development)

| ID | Issue (What was wrong?) | Type | Why did this happen? (Easy Explanation) | Current Status |
|---|---|---|---|---|
| **SHG-010** | Dominica footer link on `/zh/programs/.../dominica/` pointed to the homepage instead of the Dominica page. | **Real Code / Template Bug** | Copy-pasted footer/template link with a wrong relative `href` (`index.html` or `/`) on the Chinese page. | Fixed in prior Chinese audit batch. |
| **SHG-019** | Suspected blank initial HTML on `/zh/partners/` before JS ran. | **Audit Check (False Alarm / Retest)** | Initial check found H1, intro, and form present in HTML; flagged just to confirm live browser rendering. | No blank-page defect found; retest in live browser. |
| **SHG-035** | Language switcher (`language-switcher.js`) could fall back to homepage or drop URL campaign parameters (`?utm_...`). | **Real Code Bug** | When switching languages, JS redirected using static path mapping without always preserving `window.location.search` or checking equivalent localized slugs. | Fixed in prior `language-switcher.js` updates. |
| **SHG-052** | `/zh/partners/` marked Company Name with `*` (required) even though the hint said *"individuals need not fill it in"*. | **Real UI / Validation Bug** | Form label (`*`) and conditional JS validation rules were out of sync between English/Chinese partner forms. | Fixed in prior partner form batch. |

---

## 3. UI / UX & Form Usability

| ID | Issue (What was wrong?) | Type | Why did this happen? (Easy Explanation) | Current Status |
|---|---|---|---|---|
| **SHG-018** | Intro overlay had untranslated `"Enter Platform"` button and overlapped desktop UI. | **Translation + CSS Bug** | The overlay text was left hardcoded in English inside the Chinese template and CSS z-index/spacing overlapped on some viewports. | Fixed (`进入网站`). |
| **SHG-022** | `/zh/contact/` had First Name before Last Name (`名*` before `姓*`) and English time-zone labels (`UTC+04:00...`). | **Localisation / UX Bug** | Direct English form structure was copied to `/zh/` without adapting Chinese name order (`姓 * / 名 *`) and translating `<select>` time-zone options. | Fixed (`TR-30`, `TR-31`). |
| **SHG-027** | Preferred Language dropdown differed across `/`, `/zh/`, `/zh/contact/`, `/zh/realestate/`. | **Code Consistency Bug** | Each static page had its own hardcoded `<select>` `<option>` list instead of a single shared form component. | Fixed in prior form sync. |
| **SHG-029** | Duplicate/concatenated link labels like `成为合作伙伴 成为合作伙伴` and `活动 最新` on `/zh/aboutus/` & footer. | **HTML / CSS Bug** | A visual `"新"` (New) badge `<span>` was placed inside the `<a>` tag without spacing/separation, or hidden text duplicated the visible label. | Fixed (`TR-11`, `TR-12`). |
| **SHG-038** | Service cards said `"悬停展开详情"` ("Hover to expand") — hover does not exist on mobile touchscreens. | **UX / Copy Bug** | Desktop-centric copy was translated literally without accounting for mobile tap interaction. | Fixed (`TR-28`). |

---

## 4. Technical SEO

| ID | Issue (What was wrong?) | Type | Why did this happen? (Easy Explanation) | Current Status |
|---|---|---|---|---|
| **SHG-003** | `/zh/realestate/` `<title>` and `<meta name="description">` were still in English. | **SEO / Localisation Bug** | The page body was translated to Chinese, but the `<head>` SEO `<title>`, `description`, and Open Graph tags were forgotten in English. | Fixed in prior `/zh/` SEO batch. |
| **SHG-008** | `/zh/` homepage meta description started with duplicated brand name `谢里夫集团（谢里夫集团）`. | **Copy / Metadata Bug** | Find-and-replace or AI translation replaced *"Sharif Group"* inside parentheses with Chinese, turning *"Sharif Group (Sharif Group)"* into a duplicate. | Fixed (`TR-02`). |
| **SHG-030** | `/zh/webinars/` vs `/zh/events/` URL alias consistency. | **SEO Optimisation** | Old `/webinars/` URLs still existed alongside `/events/`, even though `.htaccess` 301 redirects and canonical tags already pointed to `/events/`. | Canonical & `.htaccess` redirects verified. |
| **SHG-034** | Statistics numbers showed `0` in raw HTML on `/zh/educationaladvisory/` before JS counter animation ran. | **Code / SEO Bug** | Animated counters started at `0` in raw HTML and only counted up via JS on scroll—meaning crawlers/non-JS tools saw `0`. | Fixed in prior batch. |
| **SHG-024** | Generic `zh` vs `zh-Hans`/`zh-CN` hreflang and localized JSON-LD. | **SEO Enhancement (P4)** | Site uses `lang="zh"` globally; regional `zh-Hans`/`zh-CN` tags are optional SEO improvements, not broken behavior. | Optional enhancement. |
| **SHG-043** | Baidu Webmaster Tools setup & indexing verification. | **Audit / External SEO Task** | Requires access to Baidu Webmaster account (cannot be verified from website code alone). | External client/SEO task. |

---

## 5. Infrastructure, Performance & Security

| ID | Issue (What was wrong?) | Type | Why did this happen? (Easy Explanation) | Current Status |
|---|---|---|---|---|
| **SHG-031** | Some pages/blogs use external image URLs (`northimmigration.com`, `greeklist.co.uk`, etc.). | **Infrastructure / Content Risk** | Articles/templates were originally built using external image links instead of uploading every asset to `/assets/images/`. If an external site deletes an image, it breaks. | Audit/self-host externally linked images where needed. |
| **SHG-032** | Content Security Policy (CSP) headers flagged as permissive. | **Security Hardening (P3)** | Inline `<script>`/`<style>` tags and third-party scripts (Tailwind CDN, FontAwesome, amCharts, WhatsApp) require permissive CSP directives unless refactored. | Needs server header review + regression testing. |
| **SHG-033** | `/robots.txt` listed admin paths; reminded that `robots.txt` is not access control. | **Audit / Hardening Note (P4)** | Standard security reminder; actual admin endpoints are protected by PHP session/token auth (`requireAdminAuth()`), not `robots.txt`. | Hardening reminder only. |
| **SHG-040** | `/zh/` page load made ~80 requests including ~25 Chinese font files. | **Performance Optimisation (P3)** | Google Fonts / Noto Sans SC splits Chinese fonts into many unicode-range `.woff2` chunks. | Measure via PageSpeed/Lighthouse. |
| **SHG-044** | Legacy `X-XSS-Protection` header present in `.htaccess`. | **Security Hardening (P4)** | Older security header included in `.htaccess` template (`X-XSS-Protection: 1; mode=block`), now deprecated in modern browsers. | Optional `.htaccess` cleanup. |

---

## 6 & 7. Chinese Localisation Defects (`SHG-002`, `SHG-006`, `SHG-009`, `SHG-012`, `SHG-020`, `SHG-023`, `SHG-025`, `SHG-026`, `SHG-028`, `SHG-036`, `SHG-046`, `SHG-047`, `SHG-050` & `TR-01`–`TR-32`)

All of these share the **exact same root cause**:

- **What went wrong:**
  - Wrong building name: `"The Binary Tower"` translated literally as `"双子塔"` (*Twin Towers* — wrong building!) (`SHG-002` / `TR-01`).
  - Wrong legal/industry terms: `"Residency"` translated as `"住院医师"` (*medical residency doctor training*, `SHG-050`) and `"Investment Costs"` translated as `"学费标准"` (*tuition fees*, `SHG-046`).
  - Literal/unnatural wording: `"Cookie Policy"` → `"信息记录程序政策"` (`SHG-009`), `"Executive"` → `"执行"` (*execute*, `TR-15`), stiff/machine-translated sentences (`SHG-020`).
  - Untranslated English leftovers: `"Real Estate 迪拜房地产咨询"`, `"Enter Platform"`, `"Preferred Date"`, `"Preferred Method"`, `"Time Zone"`, `"Back to All Articles"`, `"Desk Answers"`, `"READ MORE"`, `"Oct 03, 2026"`, `"LIVE"`, `"Calcutta"` (`SHG-006`, `SHG-012`, `SHG-018`, `SHG-025`, `SHG-026`, `SHG-047`, `TR-32`).
  - Copy-paste & brand inconsistency: Residency filter labeled `"所有入籍项目"` (Citizenship instead of Residency, `SHG-028`), `"沙里夫集团"` instead of `"谢里夫集团"` (`SHG-023`).
- **Type:** **Localisation / AI Translation Errors + Copy-Paste Template Bugs**.
- **Why it happened:** Over 143 Chinese URLs were generated via bulk AI translation without a locked bilingual glossary or native Chinese proofreading, and shared UI strings were scattered across static HTML, `zh.json`, `cms-live.js`, `blog-translator.js`, and `blog-regen.php`.
- **Status:** Fixed and verified across commits `9509e046`, `12177c8c`, and `8197dfba`.

---

## 8. Section 10 — Management-Reported Website Requirements (`SHG-054` to `SHG-057`)

| ID | Issue (What was wrong?) | Type | Why did this happen? (Easy Explanation) | Current Status |
|---|---|---|---|---|
| **SHG-054** | Residual outdated **Dominica UK visa-free** claims (`"132 countries including the EU and UK"`, `"Extended UK Stays"`) were still inside CMS defaults/JSONs, and `GB` (United Kingdom) was missing from Dominica's `WorldMap.html` (`#C57C6C` Visa Required). | **Client Rule Update + Incomplete Earlier Fix (Code/Data Sync Bug)** | In July 2023, the UK began requiring a visa for Dominica citizens. Earlier updates fixed the static HTML text (`faqQ17`/`faqA17` and table), **but forgot to update `admin/cms.js`, `*_content.json`, and the embedded `WorldMap.html` iframe** because the same data is duplicated in multiple places. | **Fixed & pushed** (`737affa4`). |
| **SHG-055** | `/citizenshipbyinvestment/` (English Dominica card) showed **USD 100,000** instead of **USD 200,000**. | **Client Rule Update + Data Duplication Bug** | Dominica raised its minimum investment to USD 200,000. Program pages, Eligibility Checker, blogs, and CMS JSONs were updated to `$200,000`, **but the hardcoded card text in `citizenshipbyinvestment/index.html` was missed** (and `language-switcher.js` skips overwriting English HTML with `en.json`). | **Fixed & pushed** (`56fa0e7b`; now also synced centrally via `cms-live.js`). *(Note: the `$100,000` on Dominica's Real Estate card is the separate 4-person government fee, not the minimum investment.)* |
| **SHG-056** | Management wants direct WordPress-style **general page & text editing** restored in `/admin/` (currently v2.0 only has Blogs, Webinars, and Form Leads). | **System Architecture Limitation (Not a Simple Bug)** | The previous v1 visual editor (`cms-loader.js` + `sgcms_dom_overrides`) used fragile CSS selector overlays on 570+ static HTML files—which caused **English text leaking onto AR/FA/ZH pages, encoding corruption, stale cache conflicts, and SEO/JSON-LD mismatches**. That is why v2.0 restricted `/admin/` to structured modules. Restoring full multi-language page editing safely requires a proper **CMS/SSR rebuild**, not a quick patch. | **Architectural block — requires formal scope/rebuild decision.** |
| **SHG-057** | Admin blog dropdown (`blog-editor.html` & `blog-write.html`) merged `"Corporate & Tax Strategy"` and `"Sharif Group Insights"` into `"Sharif Group — Corporate & News"`, and lacked `"Golden Visa — General"`. | **Real Admin UI Regression Bug** | When the new v2.0 blog editors were built, the `<select>` dropdown was simplified without checking the 8 filter tabs on the public blog (`/blog/`, `/ar/blog/`, `/fa/blog/`, `/zh/blog/`), breaking the match between admin selection and public filtering. | **Fixed & pushed** (`3d5e8dd8`). |

---

## Big Picture: Why Do These Issues Keep Happening?

1. **No Single Source of Truth (Static Duplication):** One piece of data (like Dominica's price or visa rules) lives in **6–8 separate places**: 4 language HTML trees, 4 `locales/*.json` files, `cms.js`, `published_content.json`, MySQL, `WorldMap.html`, and `eligibilitychecker` JS. Updating one place leaves others outdated.
2. **Bulk AI Translation Without a Glossary:** Generating 140+ Chinese pages without locked legal/real-estate terminology caused literal mistranslations (`双子塔`, `住院医师`, `学费`).
3. **Admin vs. Public Drift & Cache Sync:** Because `/admin/` was refactored into v2.0 separately from the public static HTML templates, dropdowns (`SHG-057`) and static vs. MySQL snapshots (`published_content.json` overwrites during deployment) fell out of sync.
