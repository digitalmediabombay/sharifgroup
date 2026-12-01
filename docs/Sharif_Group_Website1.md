<!-- Page 1 -->

          SHARIF GROUP
WEBSITE TEAM / TECHNICAL QUALITY ASSURANCE


Website Technical & Chinese Localisation
Issue Report
Prepared for development, QA, SEO and Chinese localisation. 41 issues and implementation
requirements: P1: 7; P2: 17; P3: 12; P4: 5. Preserve approved source content. See Sections 6 and 10 for
additional P1 items.
Evidence: “Observed” refers to retrieved text, metadata or links, not a full browser test. The supplied 29 Nov follow-up (approx.
14:40) did not verify HTTP status, JavaScript or mobile rendering. “Retest” means further validation is required; P4 is
optimisation or hardening. No P0 issue has been demonstrated.

1. Priority engineering checks
 ID /           Issue, location and evidence                         Required action / closure
 priority
 SHG-001        Public sample article                                Unpublish the test content if present in any
 P1             /zh/blog/sample-dominica-artcile/; check EN,         language. Verify HTTP 404/410 (or approved
                AR, FA equivalents                                   replacement redirect), remove sitemap entries and
                Observed: Chinese sample page still                  check current indexability.
                returns content: title/H1 我喜欢运动。我每
                天早起跑步; label 示例文章; meta
                description “sample blog”. HTTP status,
                current sitemap and other language
                variants require verification.

 SHG-004        Mainland China resource loading                      Test from a mainland China location. Ensure core
 P1             /zh/ and shared templates                            text, images, menus and forms work when optional
                Risk / untested: External fonts, scripts,            external resources fail. Self-host or replace critical
                icons and maps may fail or delay rendering.          dependencies where justified.
                No mainland China network test was
                completed.

 SHG-011        Webinar date and status synchronisation              Use the company-approved event calendar as a
 P1             /zh/; /; /zh/events/dominica-from-decision-to-       single data source. Synchronise dates, registration
                passport/                                            states and past-event archiving across languages
                Observed / retest: Chinese homepage: 9               and rendered/HTML views.
                Dec 2026; event detail: 25 Nov, registration
                open and countdown text. English
                homepage also lists 25 Nov as upcoming.
                Live timer behaviour untested.

 SHG-021        XML sitemap validation                               Check raw XML, response status, content type,
 P2             /sitemap.xml                                         canonical URLs and search-console processing.
                Retest: One XML parser error was                     Repair any verified errors and remove invalid or
                recorded; no new raw XML validation is               non-indexable entries.
                available. A sitemap defect remains
                unconfirmed.




                                                                                                                                1

<!-- Page 2 -->

          SHARIF GROUP
02 / WEBSITE DEVELOPMENT

Functional behaviour
Retest on the current release. For form tests, use staging or an explicitly authorised test environment.

 ID /            Issue, location and evidence                         Required action / closure
 priority
 SHG-010         Incorrect footer destinations                        Fix incorrect targets in the affected templates.
 P2              /zh/programs/citizenshipbyinvestment/domini          Preserve correct links; click-test programme links in
                 ca/;                                                 each language on desktop/mobile.
                 /programs/citizenshipbyinvestment/dominica/;
                 retest
                 /zh/programs/residencybyinvestment/uae/
                 Observed / retest: Dominica footer link
                 points to the homepage. The Chinese
                 citizenship listing has a correct Dominica
                 link. UAE programme quick links require
                 separate retest.

 SHG-019         Partner page initial content                         Verify raw HTML, final DOM and status. Fix only a
 P2              /zh/partners/                                        reproducible delivery issue; close if content is
                 Content present / retest: The supplied               consistently available and tests pass.
                 content check retrieved an H1, introduction
                 and form. No current blank-page defect is
                 established. Initial HTML delivery and
                 browser rendering remain unverified.

 SHG-035         Language switcher and campaign                       Test equivalent-page navigation, fallback for missing
 P2              parameters                                           translations, refresh/back and UTM retention.
                 Internal pages; /assets/js/language-switcher.js      Preserve appropriate parameters and prevent 404s.
                 Partial / retest: Static link inspection
                 suggested homepage fallback; code review
                 indicated possible loss of query parameters.

 SHG-052         Company name validation for individual               When Individual is selected, company name must be
 P2              partners                                             optional if required by the existing specification. For
                 /zh/partners/; /partners/                            Company, apply approved required-field rules; test
                 Observed / retest: The Chinese label 公司              both paths safely.
                 名称* conflicts with the instruction 个人无
                 需填写。 (individuals need not fill it in).
                 Conditional JavaScript validation remains
                 untested.

Functional acceptance
Check each affected interaction in the live browser, not just its HTML: follow the relevant link, switch
between equivalent languages, and verify the correct validation state for each form type. Capture the
exact URL and actual result.




                                                                                                                                2

<!-- Page 3 -->

         SHARIF GROUP
03 / UI/UX

Interface and form usability
Validate actual rendered behaviour on desktop and mobile; preserve the company’s approved design and interaction
requirements.

 ID /          Issue, location and evidence                      Required action / closure
 priority
 SHG-018       Intro overlay and untranslated button             Fix any overlay overlap or blocking interaction; test
 P2            /zh/                                              first visit and dismissal. Translate Enter Platform as
               Observed / retest: “Enter Platform”               进入网站; respect reduced-motion settings.
               remains in the Chinese content. Overlay
               overlap was captured in a desktop
               screenshot; current rendered overlap and
               dismissal require a browser retest.

 SHG-022       Chinese contact form localisation                 Use Chinese name order or a full-name field where
 P2            /zh/contact/; /zh/                                appropriate. Localise remaining time-zone labels;
               Observed / retest: Contact form has 名 *           retain editable country/time-zone choices. UAE
               before 姓 * and shows UAE prefix +971.             defaults alone are not a defect.
               Contact field labels are Chinese; review
               time-zone options and other templates
               separately.

 SHG-027       Inconsistent form language choices                Use one approved list of supported languages across
 P3            /zh/; /zh/contact/; /zh/realestate/; /            forms; verify displayed labels and submitted values.
               Retest: Differing language options and
               missing Chinese on the English form were
               reported.

 SHG-029       Duplicate or concatenated link labels             Inspect rendered text and accessibility names.
 P3            /zh/aboutus/; shared footer                       Remove actual duplicates and separate decorative
               Retest: Repeated partner text and badge           badges without hiding essential information.
               text were reported; extraction may
               duplicate hidden labels.

 SHG-038       Hover-dependent card details                      Ensure details open via tap, click and keyboard.
 P3            /zh/; partner/service cards                       Localise the interaction hint to match the actual
               Partial / retest: Hover instruction               behaviour.
               observed; touch and keyboard behaviour
               untested.

Interface acceptance
No unintended overlaps, duplicate visible labels, inaccessible hover-only interactions or untranslated
interface strings. Forms use understandable labels and allow users to select their correct country and
time zone.




                                                                                                                          3

<!-- Page 4 -->

         SHARIF GROUP
04 / TECHNICAL SEO

SEO and indexing issues
Check current source and rendered metadata; do not infer indexation or traffic losses from HTML observations.

 ID /           Issue, location and evidence                        Required action / closure
 priority
 SHG-003        Chinese page titles and descriptions                Translate the real estate title and description; crawl
 P2             /zh/realestate/ (confirmed affected); audit other   current Chinese metadata, including social tags. Fix
                /zh/ URLs                                           only verified omissions.
                Observed / partial: Real estate title and
                meta description remain English. Education,
                privacy and Saint Lucia titles are Chinese;
                do not list them as confirmed title defects.
                Other metadata and pages require crawl.

 SHG-008        Duplicated brand in metadata                        Remove the repeated name in the description; verify
 P2             /zh/                                                and align Open Graph/Twitter descriptions with
                Observed: Homepage meta description still           approved brand naming.
                begins 谢里夫集团（谢里夫集团）. Check
                the corresponding social tags before editing.

 SHG-030        Event URL consistency                               Keep the canonical consistent. Align internal links
 P4             /zh/events/; /zh/webinars/                          and sitemap; add a permanent redirect only if the
                Optimisation / retest: /zh/webinars/                alias is unnecessary and the team approves.
                declares /zh/events/ as canonical.
                Duplicate URL risk is reduced; HTTP
                redirect behaviour and indexation are
                unverified.

 SHG-034        Zero values in initial statistics                   Compare source and final rendered values. If
 P3             /zh/educationaladvisory/                            needed, expose approved final values in HTML and
                Retest: Zero values were observed in                use animation only as enhancement.
                served HTML; animation may update them.

 SHG-024        Language metadata and structured data               Check reciprocal hreflang, canonical and relevant
 P4             /zh/; shared templates                              structured data. Use zh-Hans or zh-CN only where
                Enhancement: Generic zh is valid. More              consistent with the approved locale strategy.
                specific language tags and localised JSON-LD
                may improve targeting.

 SHG-043        Baidu technical indexing setup                      If applicable to the agreed SEO scope, check existing
 P4             /robots.txt; sitemap; webmaster account             Baidu Webmaster Tools access, submission and
                Not tested: Account verification and                indexing; record evidence.
                indexing were not tested; robots.txt alone
                does not establish absence.

SEO acceptance
Each discovered URL should have a recorded status, final destination, indexability, title, description, H1,
canonical and hreflang result. Confirm all Chinese equivalents map correctly; document intentional
redirects, noindex pages and exceptions.




                                                                                                                             4

<!-- Page 5 -->

         SHARIF GROUP
05 / INFRASTRUCTURE & SECURITY

Performance and technical hardening
The audit was passive. These are observations or review tasks; no exploitable vulnerability or actual performance failure was
established.

 ID /           Issue, location and evidence                        Required action / closure
 priority
 SHG-031        Externally hosted images                            Check availability, approved licensing, dimensions
 P3             /zh/; real estate and education pages; articles     and load performance. Use optimised self-hosted
                Observed / retest: External image                   images or approved CDNs where appropriate.
                references were observed; actual image
                failures were not established.

 SHG-032        Content Security Policy (CSP)                       Have the authorised security team review the policy,
 P3             Site response headers                               remove unnecessary allowances after compatibility
                Retest / hardening: Permissive script               testing, and verify normal site functionality.
                directives were reported; current headers
                and exploitability were not tested.

 SHG-033        Administrative access protection                    Verify authentication, authorisation and MFA in an
 P4             /robots.txt; internal configuration                 authorised internal review. Treat robots directives
                Hardening: Listed admin paths are not               as crawl controls, not access controls.
                evidence of insecure access. No admin tests
                were performed.

 SHG-040        Font and media performance                          Measure mobile/desktop performance and transfer
 P3             /zh/                                                sizes. Optimise fonts, video, images and caching
                Retest: One recorded load contained 80              based on actual measurements, not request counts
                requests, including about 25 Chinese font           alone.
                files; no timing or transfer-size
                measurement was available.

 SHG-044        Legacy X-XSS-Protection header                      Confirm the live header and modern browser policy.
 P4             Site response headers                               Remove obsolete configuration where appropriate;
                Hardening / retest: A deprecated header             regression-test after changes.
                was observed; current configuration is
                unverified.

Technical acceptance
Record before/after measurements, response headers and relevant network or console evidence.
Confirm that changes do not break language switching, forms, images, media or navigation. Conduct any
privileged security testing internally with authorisation.




                                                                                                                                5

<!-- Page 6 -->

         SHARIF GROUP
06 / CHINESE LOCALISATION

Chinese language defects — part 1
Prioritise clear semantic errors and shared template strings. Use the company’s approved source language and terminology.

 ID /           Issue, location and evidence                      Required action / closure
 priority
 SHG-002        Incorrect office building translation             Use the approved official building name in all
 P1             /zh/contact/; shared footer                       address blocks and map headings. See correction
                Observed: Contact address and map                 sheet.
                heading use 双子塔. Homepage footer also
                uses this term while its contact section uses
                The Binary Tower. The correct name is The
                Binary Tower.

 SHG-006        Mixed-language navigation                         Inspect actual menus and translate unintended
 P2             /zh/; shared desktop/mobile menus                 English labels, preserving approved names.
                Observed / retest: English prefixes remain,
                including Real Estate 迪拜房地产咨询,
                Educational Advisory and About Sharif
                Group. Verify rendered desktop/mobile
                menus.

 SHG-009        Incorrect Cookie Policy terminology               Use Cookie 政策 consistently; translate terminology
 P2             /zh/cookiepolicy/; footer; policy text            only, without changing company policy.
                Observed: 信息记录程序政策 is a literal
                and unclear rendering.

 SHG-012        Incomplete blog and article localisation          Audit shared article cards, breadcrumb, FAQ
 P2             /zh/blog/; older article templates                headings, related posts and read-more buttons.
                Observed: First Chinese blog card remains         Translate unintended English UI text.
                “Dominica Passport for Afghans in 2026”
                with “READ MORE”. Article UI also includes
                “Back to All Articles” and “Desk Answers”.

 SHG-020        Unnatural Chinese copy on core pages              Use the proposed linguistic corrections and a native-
 P2             /zh/aboutus/; core programme, education and       language review against approved source content.
                property pages                                    Do not change substantive claims.
                Observed / expanded: Literal or awkward
                wording was observed; machine-translation
                origin is unverified.

 SHG-023        Inconsistent Chinese brand spelling               Use the company-approved brand spelling
 P3             /zh/eligibilitychecker/                           consistently in visible text and metadata.
                Observed: Eligibility page title is 投资入籍
                资格评估 | 沙里夫集团迪拜; the brand
                spelling differs from 谢里夫集团 elsewhere.

 SHG-025        English date formats and category labels          Apply appropriate Chinese date formatting and
 P3             /zh/; blog and event templates                    category/label translations consistently.
                Observed: English dates, tags and LIVE
                labels were observed.




                                                                                                                            6

<!-- Page 7 -->

         SHARIF GROUP
07 / CHINESE LOCALISATION

Chinese language defects — part 2
Draft translations are not automatically approved copy. Confirm the live string and intended source meaning before publishing.

 ID /           Issue, location and evidence                       Required action / closure
 priority
 SHG-026        Untranslated image and video text                  Translate meaningful alt text and media fallback
 P3             /zh/aboutus/; /zh/; programme pages                strings; preserve empty alt on decorative images
                Observed / retest: English image labels            and approved brand names.
                and fallback text were reported.

 SHG-028        Incorrect blog residency filter label              Use 所有居留项目 and verify the underlying filter
 P3             /zh/blog/
                                                                   returns the intended residency articles.
                Observed / retest: First residency-filter
                option is 所有入籍项目 (all citizenship
                programmes); the actual filtering
                interaction is untested.

 SHG-036        Inconsistent programme terminology                 Apply the approved translation glossary
 P3             /zh/; shared menus and forms                       consistently; do not rename or redefine
                Editorial / retest: Panama programme               programmes without approval.
                names differ; these may be valid aliases.

 SHG-046        Investment costs translated as tuition             Replace the affected section-navigation label with 投
 P2             /zh/programs/citizenshipbyinvestment/domini        资金额与费用 or 费用明细, matching the intended
                ca/; nauru/; stlucia/;
                /zh/programs/residencybyinvestment/portugal        fee section.
                /
                Observed: 学费标准 (tuition fee rates)
                occurs in the in-page section jump links on
                all four listed programme pages.

 SHG-047        Untranslated form labels and                       Translate the three observed labels. Audit other
 P2             placeholders                                       form templates for actual untranslated strings;
                /zh/residencybyinvestment/                         verify errors and success states in an authorised
                Observed: “Preferred Date”, “Preferred             test.
                Method” and “Time Zone” remain English on
                the residency listing form. Contact-page
                labels are Chinese; the alleged country-
                search placeholder was not found.

 SHG-050        Residency mistranslated as medical                 Replace with 我如何选择最适合自己的投资居留项
 P2             training
                                                                   目？ after source-meaning review; check other
                /zh/blog/what-is-residency-by-investment-
                simple-guide/
                                                                   investment residency terminology.

                Observed: FAQ question 我如何选择最佳的
                住院医师项目？ incorrectly refers to a
                medical residency programme.

Localisation acceptance
Every affected Chinese page must display the correct approved wording, with no unintended English
fallbacks, inconsistent terminology, broken characters, truncation or overflow. Validate on desktop and
mobile. A qualified Chinese reviewer should sign off the corrected text.


                                                                                                                             7

<!-- Page 8 -->

SHARIF GROUP




               8

<!-- Page 9 -->

          SHARIF GROUP
08 / TRANSLATION CORRECTIONS · 1 OF 3

Chinese correction sheet
Exact reported strings and draft replacements. Check current text before editing; apply shared fixes across relevant templates.
All linguistic drafts require source-meaning and native-language review.

 Reference / location Existing text                          Proposed Chinese                     Implementation note
 SHG-046 / Programme        学费标准                             投资金额与费用 / 费用明细                       Investment costs, not tuition.
 section jump links

 SHG-047 /                  Preferred Date                   期望沟通日期                               Localise field label.
 /zh/residencybyinvest
 ment/

 SHG-047 /                  Preferred Method                 首选联系方式                               Localise field label.
 /zh/residencybyinvest
 ment/

 SHG-047 /                  Time Zone                        所在时区                                 Localise field label.
 /zh/residencybyinvest
 ment/

 SHG-012 / Chinese          Back to All Articles / Desk      返回全部文章 / 顾问解答                        Translate article UI; confirm
 article templates          Answers                                                               approved meaning of “Desk”.

 SHG-050 / RBI guide        我如何选择最佳的住院医                      我如何选择最适合自己的投                         Investment residency, not
 FAQ                                                                                              medical residency.
                            师项目？                             资居留项目？

 TR-01 / SHG-002            阿拉伯联合酋长国 迪拜 商                    阿拉伯联合酋长国迪拜商业                         '双子塔' = 'Twin Towers' —
 /zh/contact/ ; footer                                                                            wrong building. Keep the
                            业湾 双子塔 116 室                     湾 The Binary Tower 大厦                official English name so
                                                             116 室                                visitors can find it.

 TR-01b / SHG-002           前往双子塔总部                          前往总部（The Binary                      Same error in the map
 /zh/contact/                                                                                     heading.
                                                             Tower）

 TR-02 / SHG-008            谢里夫集团（谢里夫集                       谢里夫集团（Sharif Group）                  Brand duplicated; Chinese
 /zh/ meta, OG, Twitter                                                                           dash is '——' not '–'.
                            团）– 迪拜商业湾备受信赖                    ——总部位于迪拜商业湾的
                            的私人咨询机构，专注第                      私人咨询机构，专注第二护
                            二护照、黄金签证、高端                      照、阿联酋黄金签证、高端
                            地产投资及国际名校教育                      房产投资及国际名校教育规
                            规划。                              划。

 TR-03 / SHG-009            信息记录程序政策 / 信息                    Cookie 政策 / Cookie                   Literal rendering; Chinese
 Footer (all /zh/);                                                                               sites use 'Cookie'.
 /zh/privacypolicy/ §6      记录程序

 TR-04a / SHG-006           Real Estate 迪拜房地产咨               迪拜房产咨询                               Remove English prefix.
 Nav (all /zh/)
                            询

 TR-04b / SHG-006           Educational Advisory 留学          留学与教育咨询                              Remove English prefix.
 Nav (all /zh/)
                            教育咨询




                                                                                                                                   9

<!-- Page 10 -->

       SHARIF GROUP

Reference / location Existing text            Proposed Chinese   Implementation note
TR-04c / SHG-006     About Sharif Group 关于谢   关于谢里夫集团            Remove English prefix.
Nav (all /zh/)
                     里夫集团




                                                                                          10

<!-- Page 11 -->

          SHARIF GROUP
08 / TRANSLATION CORRECTIONS · 2 OF 3

Chinese correction sheet
Exact reported strings and draft replacements. Check current text before editing; apply shared fixes across relevant templates.
All linguistic drafts require source-meaning and native-language review.

 Reference / location Existing text                          Proposed Chinese                     Implementation note
 TR-04d / SHG-006           About Founder | Ali Sharif       创始人简介：阿里·谢里夫                         Remove English prefix; use
 Nav (all /zh/)                                                                                   colon.
                            创始人简介 | 阿里·谢里夫

 TR-04e / SHG-006           Social Responsibility 企业         企业社会责任                               Remove English prefix.
 Nav (all /zh/)
                            社会责任

 TR-05 / SHG-018            Enter Platform                   进入网站                                 Untranslated button.
 /zh/ intro overlay

 TR-06 / SHG-023            投资入籍资格评估 | 沙里夫                   投资入籍资格评估 | 迪拜谢里                      Unify brand transliteration
 /zh/eligibilitychecker/                                                                          as 谢里夫集团.
 <title>                    集团迪拜                             夫集团

 TR-06b / SHG-023           检查您的资格 60 秒找到您                   60 秒评估资格，找到适合您                       Use one term (资格评估)
 /zh/eligibilitychecker/
                                                                                                  everywhere.
 H1; About page             的第二本护照 / 资格检查                    的第二本护照 / 资格评估

 TR-07 / SHG-012            Dominica Passport for            2026 年阿富汗公民申请多米                      Untranslated card.
 /zh/blog/ first card       Afghans in 2026 / READ
                            MORE                             尼克护照指南 / 阅读更多

 TR-08 / SHG-026            Your browser does not            您的浏览器不支持视频播                          Fallback text.
 /zh/aboutus/ video         support the video tag.
                                                             放。

 TR-09 / SHG-025            Oct 03, 2026 · CITIZENSHIP       2026 年 10 月 3 日 · 投资入                Chinese date format and tags.
 /zh/ blog cards
                                                             籍

 TR-10 / SHG-028            所有入籍项目                           所有居留项目                               Copy-paste error.
 /zh/blog/ residency
 filter

 TR-11 / SHG-029            成为合作伙伴 成为合作伙                     成为合作伙伴                               Duplicated text.
 /zh/aboutus/
                            伴

 TR-12 / SHG-029            活动 最新 / 成为合作伙伴                   活动（新） / 成为合作伙伴                       Badge concatenated into link
 Footer                                                                                           text.
                            最新                               （新）— or show a '新' badge
                                                             outside the link text

 TR-13 / SHG-020            成就每一次成功的团队。                      每一次成功背后的专业团队                         Literal word order.
 /zh/aboutus/ H2

 TR-14 / SHG-020            一个由客户满意、积极的                      以客户满意为本，以回馈社                         Draft stylistic rewrite; native
 /zh/aboutus/ H2                                                                                  editor must preserve source
                            社区影响以及持续进步引                      会为责，以持续精进为志—                         meaning.

                            领我们一切行动的未来。                      —这是我们面向未来的承
                                                             诺。




                                                                                                                                11

<!-- Page 12 -->

          SHARIF GROUP
08 / TRANSLATION CORRECTIONS · 3 OF 3

Chinese correction sheet
Exact reported strings and draft replacements. Check current text before editing; apply shared fixes across relevant templates.
All linguistic drafts require source-meaning and native-language review.

 Reference / location Existing text                          Proposed Chinese                     Implementation note
 TR-15 / SHG-020            执行简报 / 执行咨询服务                    公司概要 / 高级顾问咨询台                       '执行' (execute) is a
 /zh/aboutus/ eyebrows
                            台                                                                     mistranslation of 'executive'
                                                                                                  here.

 TR-16 / SHG-020            护照交付成功时刻                         客户领取护照的喜悦时刻                          Stiff phrasing.
 /zh/aboutus/ H2

 TR-17 / SHG-020            卓越学校。一个高度个性                      名校择校，量身定制。                           Literal sentence fragments.
 /zh/educationaladvisor
 y/ H2                      化的选择。

 TR-18 / SHG-020            谢里夫集团一手直办                        由谢里夫集团直接全程办理                         Unnatural '一手直办'.
 /zh/programs/…/domi
 nica/

 TR-19 / SHG-020            精准全透明费用报价单                       透明详尽的费用报价单                           Stacked modifiers.
 /zh/programs/…/domi
 nica/

 TR-23 / SHG-020            行政制证成本                           证件办理费用                               '制证' unnatural.
 /zh/realestate/

 TR-24 / SHG-020            家政随从人员                           家政人员                                 Stilted.
 /zh/realestate/

 TR-26 / SHG-020            高级置业合伙人                          资深置业顾问                               Use only if approved English
 /zh/realestate/                                                                                  source says senior property
                                                                                                  advisor.

 TR-27 / SHG-020            咨询档案，一个负责到底                      一份档案，一个团队，全程                         Stilted.
 /zh/realestate/
                            的团队                              负责

 TR-28 / SHG-038            悬停展开详情                           点击查看详情（桌面端：悬                         Hover does not exist on
 /zh/ service cards                                                                               touch.
                                                             停查看）

 TR-30 / SHG-022            名*／姓*                            姓 * ／ 名 * (or single field: 姓        Chinese order is surname
 /zh/contact/ form                                           名 *)                                 first.

 TR-31 / SHG-022            UTC+04:00 (GST - Gulf      UTC+04:00（海湾标准时                            Verify actual options on each
 /zh/ form time zone        Standard Time / Dubai, Abu                                            form; localise only remaining
                            Dhabi)                     间 · 迪拜、阿布扎比）；                              English text. Keep manual
                                                                                                  overrides.
                                                             UTC+08:00（北京时间）

 TR-32 / SHG-025            LIVE / 您的时间 (Calcutta)           直播 / 您的当地时间（加尔                       English label and English
 /zh/events/                                                                                      time-zone name.
                                                             各答）




                                                                                                                                12

<!-- Page 13 -->

          SHARIF GROUP
09 / QA & RELEASE ACCEPTANCE

Testing and closure checklist
A complete raw crawl, full browser testing, mobile QA, performance measurement, form interface and validation tests and
mainland China network tests remain outstanding.

 QA area                          Required verification
 Full website crawl               Crawl the current sitemap (baseline inventory: 572 URLs, including 143 Chinese
                                  URLs). Record actual status codes, redirects, links, metadata, canonicals, hreflang
                                  and missing translations.

 Chinese language                 Review all current Chinese pages; content review coverage is partial. Compare
 coverage                         against approved source pages. Inspect menus, headings, buttons, article templates,
                                  forms and media text.

 Responsive and cross-            Test representative templates on iPhone/Android and desktop, including Chrome,
 browser QA                       Safari, Firefox and Edge. Check Chinese font rendering, text overflow, overlapping
                                  elements, touch targets, scrolling and menus.

 Interactive navigation           Verify all important internal/external links, dropdowns, language switching,
                                  buttons, event states, error pages, browser back/forward and refresh.

 Form interface and               Verify required/optional fields, localisation, conditional validation and displayed
 validation                       error/success messages. Use an authorised test environment where needed.

 Performance and                  Measure Lighthouse or PageSpeed metrics on representative pages; inspect failed
 network                          resources, request sizes and console errors. Test mainland China resource
                                  availability where a real test location is available.

 Accessibility and                Perform keyboard, contrast, screen-reader and automated accessibility checks;
 security                         verify HTTPS/TLS and headers. Conduct any privileged security testing only with
                                  explicit authorisation.

 Regression and final             Retest each listed issue. Record live/staging URL, build, browser/device, date,
 delivery                         expected/actual result and evidence. Check the other languages for regressions.
                                  Keep unverified items open.

Scope and verification notes
This standalone issue register incorporates the available content evidence and management requirements as of 29 November
2026. The supplied follow-up check at approximately 14:40 retrieved public content without a connected browser. Unverified
HTTP, JavaScript, mobile and internal tests remain open. Paths are relative to https://sharifgroup.ae/ unless shown otherwise.
Out of scope: decisions on nationality, travel eligibility, immigration rules, fees, commercial claims, contact channels, privacy-
policy wording and marketing strategy. The website team implements approved content and faithful localisation; see Section 10
for two management-directed content corrections and two admin panel requirements.




                                                                                                                               13

<!-- Page 14 -->

         SHARIF GROUP
10 / MANAGEMENT-REPORTED WEBSITE REQUIREMENTS

Content corrections & CMS restoration
Management-directed implementation requirements and observed content discrepancies. Apply approved corrections; confirm
reported admin capabilities and test all changes. Priorities reflect business and implementation impact.

SHG-054 — Remove outdated UK visa-free travel information
P1 / High · Management-directed content check · Active affected location not located

The UK visa requirement for Dominican citizens is correctly stated on the checked Dominica page. No
outdated claim was found on the checked home or citizenship overview pages in EN, ZH, FA and AR.
Management requests a full search for any residual claim.
• Check current articles, FAQs, destination lists, shared templates, metadata and the interactive
  WorldMap.html if present; the map was not tested. Remove only verified outdated UK visa-free claims.
• Preserve correct visa-required wording. Record any affected URLs and verify current content and
  caches after publishing.
Official reference: GOV.UK — UK visa requirements (Dominica listed as requiring a visa; checked 29 November 2026).

SHG-055 — Correct Dominica minimum investment amount
P1 / High · Observed on /citizenshipbyinvestment/ (English, All Programs — Dominica card)

Reported incorrect amount: USD 100,000. Required minimum: USD 200,000.
• Update the Dominica entry in Citizenship Programs and check the homepage, programme cards,
  comparison tables, FAQs and other active references in EN, FA, AR and ZH.
• Keep the amount in a centrally editable data source where practical; distinguish the minimum
  investment from additional fees and historical figures.
Official reference: Dominica CBI Unit — Investment Options (minimum investment US$200,000; checked 29 November 2026).

SHG-056 — Restore general page and text editing
P1 / High · Admin panel regression · Previous capability reported by management

Previously, authorised internal users could edit website pages and text directly. In the new admin panel,
management reports access to blogs, forms and webinar management only; general page and text editing
is no longer available to them.
• Restore the previous page and text editing capabilities for authorised staff, including the homepage,
  programme and service pages, headings, paragraphs, investment values, FAQs, and other editable
  page content.
• Support editing the existing language versions with appropriate permissions and publishing controls.
  Preserve existing content, URLs and metadata.
• Acceptance: an authorised internal editor can update and publish a test page/text change and a
  programme value in a safe test environment, with the correct language and no unintended changes
  elsewhere.




                                                                                                                     14

<!-- Page 15 -->

         SHARIF GROUP
10 / MANAGEMENT-REPORTED WEBSITE REQUIREMENTS · CONTINUED

Blog category restoration & panel comparison
SHG-057 — Restore missing editorial blog categories
P2 / Medium · Admin panel regression · Previous options reported by management; current dropdown shown in supplied
screenshot

The current Program / Category dropdown uses programme-specific options and Corporate & News.
Restore the missing distinct editorial options in the admin panel while preserving programme
associations. The public Chinese blog already displays Corporate & Tax Strategy (企业与税务战略) and
Sharif Group Insights (谢里夫集团专栏).

 Previous categories / filters                                         Current dropdown (supplied screenshot)

 • All (filter)
 • Citizenship
 • Residency
 • Golden Visa
 • Real Estate
 • Educational Advisory
 • Corporate & Tax Strategy
 • Sharif Group Insights
 The last two must be distinct editorial categories, not replaced by
 “Sharif Group — Corporate & News”.




Required implementation and acceptance
• Restore the previous editorial category choices in the article editor. Keep country-specific programme
  associations and the All filter (a public filter, not an article category).
• Do not recreate public categories that already exist. Verify mappings and filters across all languages,
  restore only missing functionality, and preserve existing articles, assignments, URLs and SEO
  metadata. Test selection, editing, publishing and filtering.

Previous vs. current admin panel review
Compare the previous and current panels, including features, user permissions, content management,
editable fields, blog categories and publishing workflows. Identify previously available functions that are
missing or restricted; record the previous capability, current state, restoration action, responsible
developer and test status. Restore approved functionality unless removal was explicitly approved by
management.
Scope note: the previous admin panel was not independently inspected. The supplied screenshot shows the current dropdown
only. Verify the regression against the previous release and the internal user role.




                                                                                                                      15

