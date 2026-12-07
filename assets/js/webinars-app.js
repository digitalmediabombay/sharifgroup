/* ==========================================================================
   Sharif Group — Webinars section · interactive demo (v3)
   Vanilla JS, no dependencies, works from file:// or any static host.
   Site rules: no recordings/archive on the site, never show the meeting platform
   name or the raw meeting URL as text.
   DEMO ONLY: registrations are stored in this browser (localStorage) and the
   payload is printed to the console in the same shape the live site's
   forms.js sends to the CRM webhook. Nothing leaves the browser.
   ========================================================================== */
(() => {
  'use strict';

  const urlParams = new URLSearchParams(window.location.search);
  const DEMO = urlParams.get('demo') === '1';
  const CRM_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbzNChoriTzyurl89bGCiTsJW1BX9SB1gaIWLF7cxhJw-LvCoGj55idtWEoSQe_yG32d/exec";
  const LANGS = ['fa', 'en', 'ar', 'zh'];
  const SITE = window.location.protocol === 'file:' ? 'https://www.sharifgroup.ae/' : '/';
  const TZ = { kabul: 'Asia/Kabul', dubai: 'Asia/Dubai', istanbul: 'Europe/Istanbul' };
  const DIAL = [
    ['+93', 'AF - Afghanistan'], ['+971', 'AE - United Arab Emirates'], ['+90', 'TR - Turkey'], ['+98', 'IR - Iran'],
    ['+92', 'PK - Pakistan'], ['+966', 'SA - Saudi Arabia'], ['+974', 'QA - Qatar'], ['+968', 'OM - Oman'],
    ['+965', 'KW - Kuwait'], ['+973', 'BH - Bahrain'], ['+44', 'GB - United Kingdom'], ['+1', 'US/CA - USA & Canada'],
    ['+49', 'DE - Germany'], ['+33', 'FR - France'], ['+31', 'NL - Netherlands'], ['+46', 'SE - Sweden'],
    ['+41', 'CH - Switzerland'], ['+39', 'IT - Italy'], ['+34', 'ES - Spain'], ['+351', 'PT - Portugal'],
    ['+30', 'GR - Greece'], ['+357', 'CY - Cyprus'], ['+356', 'MT - Malta'], ['+43', 'AT - Austria'],
    ['+32', 'BE - Belgium'], ['+45', 'DK - Denmark'], ['+47', 'NO - Norway'], ['+358', 'FI - Finland'],
    ['+48', 'PL - Poland'], ['+353', 'IE - Ireland'], ['+61', 'AU - Australia'], ['+64', 'NZ - New Zealand'],
    ['+86', 'CN - China'], ['+91', 'IN - India'], ['+60', 'MY - Malaysia'], ['+65', 'SG - Singapore'],
    ['+62', 'ID - Indonesia'], ['+66', 'TH - Thailand'], ['+81', 'JP - Japan'], ['+82', 'KR - South Korea'],
    ['+7', 'RU/KZ - Russia / Kazakhstan'], ['+20', 'EG - Egypt'], ['+964', 'IQ - Iraq'], ['+963', 'SY - Syria'],
    ['+961', 'LB - Lebanon'], ['+962', 'JO - Jordan'], ['+967', 'YE - Yemen'], ['+992', 'TJ - Tajikistan'],
    ['+998', 'UZ - Uzbekistan'], ['+993', 'TM - Turkmenistan'], ['+996', 'KG - Kyrgyzstan'], ['+994', 'AZ - Azerbaijan'],
    ['+374', 'AM - Armenia'], ['+995', 'GE - Georgia'], ['+212', 'MA - Morocco'], ['+213', 'DZ - Algeria'],
    ['+216', 'TN - Tunisia'], ['+249', 'SD - Sudan'], ['+252', 'SO - Somalia'], ['+27', 'ZA - South Africa'],
    ['+55', 'BR - Brazil'], ['+52', 'MX - Mexico'], ['+54', 'AR - Argentina'], ['+1-767', 'DM - Dominica'],
    ['+1-869', 'KN - St. Kitts & Nevis'], ['+1-758', 'LC - St. Lucia'], ['+1-268', 'AG - Antigua & Barbuda'],
    ['+1-473', 'GD - Grenada'], ['+678', 'VU - Vanuatu'], ['+674', 'NR - Nauru'], ['+239', 'ST - São Tomé & Príncipe']
  ];
  const PHONE_RULES = { '+93': /^7\d{8}$/, '+971': /^5\d{8}$/, '+90': /^5\d{9}$/, '+98': /^9\d{9}$/ };

  const I18N = window.WEBINAR_I18N;
  const BASE = window.SGCMS_WEBINARS;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- safe storage (T32: privacy hygiene & TTL) ---------- */
  const mem = {};
  const store = {
    get(k, fb) {
      try {
        const v = localStorage.getItem(k);
        if (v == null) return fb;
        const parsed = JSON.parse(v);
        if (Array.isArray(parsed)) {
          const now = Date.now();
          return parsed.filter(item => !item.expires_at || item.expires_at > now);
        }
        return parsed;
      } catch (e) { return k in mem ? mem[k] : fb; }
    },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { mem[k] = v; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  };
  const K = { lang: 'sgw.lang', demo: 'sgw.demo', edits: 'sgw.edits', regs: 'sgw.registrations', last: 'sgw.last' };

  /* ---------- language ---------- */
  const pathParts = window.location.pathname.replace(/^\/+/, '').split('/');
  const pathLang = LANGS.includes(pathParts[0]) ? pathParts[0] : null;
  const urlLang = urlParams.get('lang');
  let lang = pathLang || (LANGS.includes(urlLang) ? urlLang : 'en');
  const L = () => I18N[lang];
  const W = () => I18N[lang].webinars;
  function t(path, vars) {
    let v = path.split('.').reduce((o, k) => (o == null ? o : o[k]), W());
    if (v == null) v = path.split('.').reduce((o, k) => (o == null ? o : o[k]), I18N.en.webinars);
    if (typeof v === 'string' && vars) v = v.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
    return v;
  }
  const loc = () => ({ fa: 'fa-AF', ar: 'ar-AE', zh: 'zh-CN', en: 'en-GB' }[lang]);
  const n = x => new Intl.NumberFormat(loc()).format(x);
  const pad2 = x => new Intl.NumberFormat(loc(), { minimumIntegerDigits: 2 }).format(x);
  const prefix = () => (lang === 'en' ? '' : lang + '/');

  /* ---------- dates ---------- */
  const dLong = (d, tz) => new Intl.DateTimeFormat(lang === 'fa' ? 'fa-AF-u-ca-gregory' : loc(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: tz }).format(d);
  const dShort = (d, tz) => new Intl.DateTimeFormat(lang === 'fa' ? 'fa-AF-u-ca-gregory' : loc(), { weekday: 'short', day: 'numeric', month: 'short', timeZone: tz }).format(d);
  const dSolar = (d, tz) => new Intl.DateTimeFormat('fa-AF-u-ca-persian', { day: 'numeric', month: 'long', year: 'numeric', timeZone: tz }).format(d);
  const tm = (d, tz) => new Intl.DateTimeFormat(lang === 'fa' ? 'fa-AF' : loc(), { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(d);
  const dayNum = (d, tz) => new Intl.DateTimeFormat(lang === 'fa' ? 'fa-AF-u-ca-gregory' : loc(), { day: 'numeric', timeZone: tz }).format(d);
  const monthName = (d, tz) => new Intl.DateTimeFormat(lang === 'fa' ? 'fa-AF-u-ca-gregory' : loc(), { month: 'long', timeZone: tz }).format(d);
  const userTZ = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return ''; } })();

  /* ---------- icons ---------- */
  const I = {
    chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12l5 5L20 7"/></svg>',
    checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>',
    arrow: '<svg class="flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    crumb: '<svg class="flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M9 6l6 6-6 6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>',
    passport: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 17h6"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3z"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>'
  };
  const isFile = window.location.protocol === 'file:';
  const ROOT_PATH = isFile ? (window.location.pathname.includes('/webinars') ? '../' : '') : '/';
  const LOGO = isFile ? (window.location.pathname.includes('/webinars') ? '../assets/images/logo.svg' : 'assets/images/logo.svg') : '/assets/images/logo.svg';
  const FOOTER_LOGO = ROOT_PATH + 'assets/images/vector_2d09c4bb.svg';
  const IMC_LOGO = ROOT_PATH + 'assets/images/imclogo.webp';
  const FOOTER_VIDEO = ROOT_PATH + 'assets/videos/footer_bg_e58bba71.mp4';
  const imgRel = path => (window.location.protocol === 'file:' ? 'assets/images/' : '/assets/images/') + path;

  /* ---------- data (CMS + admin edits + demo state) ---------- */
  const demoDefaults = { status: 'upcoming', visibility: 'public', link: 'soon' };
  const SAMPLE_URL = 'https://meet.example/sharif-WEB01';
  let demo = Object.assign({}, demoDefaults, store.get(K.demo, {}));

  // Clean up any stale partial draft in localStorage so official sessions are never truncated
  try {
    const rawSchStale = localStorage.getItem('sgcms_webinar_schedule');
    if (rawSchStale) {
      try {
        const pSch = JSON.parse(rawSchStale);
        if (pSch && pSch.sessions) {
          let hasStale = false;
          for (const sKey in pSch.sessions) {
            const sItem = pSch.sessions[sKey];
            if (sItem && sItem.start_utc && new Date(sItem.start_utc).getTime() <= Date.now()) {
              hasStale = true;
              break;
            }
          }
          if (hasStale && !window.location.search.includes('preview=')) {
            localStorage.removeItem('sgcms_webinar_schedule');
          }
        }
      } catch(e) {}
    }
    const rawOld = localStorage.getItem('sgcms_webinars');
    if (rawOld) {
      const pOld = JSON.parse(rawOld);
      if (!Array.isArray(pOld) || pOld.length < 3 || !pOld[0].en || !pOld[0].en.title || !pOld[0].en.outcomes || !pOld[0].en.outcomes.length || (pOld[0].en.agenda && JSON.stringify(pOld[0].en.agenda).includes('ترحيب'))) {
        localStorage.removeItem('sgcms_webinars');
        localStorage.removeItem('sgcms_webinars_live');
      }
    }
    const rawOldLive = localStorage.getItem('sgcms_webinars_live');
    if (rawOldLive && rawOldLive.includes('ترحيب') && rawOldLive.includes('"en"')) {
      try {
        const pLive = JSON.parse(rawOldLive);
        if (pLive && pLive[0] && pLive[0].en && pLive[0].en.agenda && JSON.stringify(pLive[0].en.agenda).includes('ترحيب')) {
          localStorage.removeItem('sgcms_webinars_live');
        }
      } catch(e) {}
    }
  } catch(e) {}

  const BASELINE_SESSIONS = [
    {
        "id": "WEB01",
        "slug": "dominica-second-passport-for-afghans",
        "series": "dominica-pilot",
        "session_no": 1,
        "category": "Citizenship",
        "subcategory": "dominica",
        "start_utc": "2026-11-12T15:30:00Z",
        "date_confirmed": true,
        "duration_min": 65,
        "room_opens_min_before": 10,
        "event_status": "upcoming",
        "registration_open": true,
        "capacity": 100,
        "join_visibility": "public",
        "join_url": "",
        "language_code": "fa",
        "utm_campaign": "dominica-pilot",
        "status_en": "published",
        "status_fa": "published",
        "status_ar": "published",
        "status_zh": "published",
        "speakers": [
            {
                "name": "Mohammad Borsalani",
                "title": "Senior Consultant, Caribbean Citizenship Programs",
                "affiliation": "Sharif Group Dubai"
            },
            {
                "name": "Mehdi Yarahmadi",
                "title": "Dominica Passport Program Specialist",
                "affiliation": "Sharif Group Dubai"
            }
        ],
        "fa": {
            "title": "پاسپورت دوم برای افغان‌ها: آشنایی با برنامه دومینیکا",
            "excerpt": "جلسه آنلاین و رایگان به زبان فارسی: برنامه شهروندی دومینیکا چیست، چرا برای افغان‌ها مهم است و چه کسانی می‌توانند درخواست بدهند.",
            "body": [
                "برای بسیاری از خانواده‌های افغان، هر سفر یعنی ماه‌ها انتظار برای ویزا. برنامه شهروندی از راه سرمایه‌گذاری دومینیکا یکی از مسیرهای قانونی برای داشتن پاسپورت دوم است و شهروندی افغانستان شما هم حفظ می‌شود.",
                "در این جلسه کارشناسان شریف گروپ تصویر روشن و صادقانه‌ای از برنامه ارائه می‌کنند: گزینه‌های سرمایه‌گذاری، افزودن اعضای خانواده، زمان تقریبی، تغییرات سال ۲۰۲۶ و محدودیت‌هایی که پیش از تصمیم باید بدانید. و در پایان به پرسش‌های شما پاسخ داده می‌شود."
            ],
            "outcomes": [
                "برنامه دومینیکا چیست و چرا برای افغان‌ها اهمیت دارد",
                "دو گزینه سرمایه‌گذاری و هزینه‌ها به‌طور کلی",
                "افزودن همسر، فرزندان و والدین به پرونده",
                "زمان تقریبی از ثبت پرونده تا دریافت پاسپورت",
                "تغییرات ۲۰۲۶: مصاحبه، بازدید حضوری و محدودیت‌ها",
                "چه کسی می‌تواند درخواست بدهد و قدم بعدی چیست"
            ],
            "speakers": [
                {
                    "name": "محمد برسلانی",
                    "title": "مشاور ارشد برنامه‌های شهروندی کارائیبی",
                    "affiliation": "شریف گروپ دبی"
                },
                {
                    "name": "مهدی یاراحمدی",
                    "title": "کارشناس برنامه پاسپورت دومینیکا",
                    "affiliation": "شریف گروپ دبی"
                }
            ],
            "agenda": [
                {
                    "time": "۰–۵",
                    "topic": "خوشامدگویی و نظرسنجی کوتاه",
                    "speaker": ""
                },
                {
                    "time": "۵–۱۰",
                    "topic": "معرفی شریف گروپ و سخنرانان",
                    "speaker": ""
                },
                {
                    "time": "۱۰–۴۰",
                    "topic": "محتوای اصلی جلسه",
                    "speaker": ""
                },
                {
                    "time": "۴۰–۴۵",
                    "topic": "قدم بعدی: مشاوره خصوصی رایگان و چک‌لیست",
                    "speaker": ""
                },
                {
                    "time": "۴۵–۶۳",
                    "topic": "پرسش‌وپاسخ زنده",
                    "speaker": ""
                },
                {
                    "time": "۶۳–۶۵",
                    "topic": "جمع‌بندی و معرفی جلسه بعد",
                    "speaker": ""
                }
            ]
        },
        "en": {
            "title": "A Second Passport for Afghans: Introducing the Dominica Programme",
            "excerpt": "A free online session in Persian: what Dominica's citizenship programme is, why it matters for Afghans and who can apply.",
            "body": [
                "For many Afghan families, every trip means months of waiting for a visa. Dominica's Citizenship by Investment programme is one of the legal routes to a second passport — and you keep your Afghan citizenship.",
                "In this session, Sharif Group's specialists give a clear and honest picture of the programme: investment options, adding family members, approximate timelines, the 2026 changes and the limitations you should know before deciding. and we finish with your questions."
            ],
            "outcomes": [
                "What the Dominica programme is and why it matters for Afghans",
                "The two investment options and an overview of costs",
                "Adding your spouse, children and parents to the application",
                "Approximate timeline from filing to passport",
                "2026 changes: interview, in-person visit and restrictions",
                "Who can apply and what the next step is"
            ],
            "speakers": [
                {
                    "name": "Mohammad Borsalani",
                    "title": "Senior Consultant, Caribbean Citizenship Programs",
                    "affiliation": "Sharif Group Dubai"
                },
                {
                    "name": "Mehdi Yarahmadi",
                    "title": "Dominica Passport Program Specialist",
                    "affiliation": "Sharif Group Dubai"
                }
            ],
            "agenda": [
                {
                    "time": "0–5",
                    "topic": "Welcome and a short poll",
                    "speaker": ""
                },
                {
                    "time": "5–10",
                    "topic": "About Sharif Group and the speakers",
                    "speaker": ""
                },
                {
                    "time": "10–40",
                    "topic": "Main content",
                    "speaker": ""
                },
                {
                    "time": "40–45",
                    "topic": "Next step: free private consultation and checklist",
                    "speaker": ""
                },
                {
                    "time": "45–63",
                    "topic": "Live Q&A",
                    "speaker": ""
                },
                {
                    "time": "63–65",
                    "topic": "Summary and next session",
                    "speaker": ""
                }
            ]
        },
        "ar": {
            "title": "جواز سفر ثانٍ للأفغان: التعريف ببرنامج دومينيكا",
            "excerpt": "جلسة مجانية عبر الإنترنت باللغة الفارسية: ما هو برنامج جنسية دومينيكا، ولماذا يهم الأفغان، ومن يحق له التقديم.",
            "body": [
                "بالنسبة لكثير من العائلات الأفغانية، يعني كل سفر انتظار تأشيرة لأشهر. يُعد برنامج الجنسية عن طريق الاستثمار في دومينيكا أحد المسارات القانونية للحصول على جواز سفر ثانٍ مع الاحتفاظ بالجنسية الأفغانية.",
                "يقدّم خبراء مجموعة شريف في هذه الجلسة صورة واضحة وصادقة عن البرنامج: خيارات الاستثمار، وإضافة أفراد العائلة، والمدة التقريبية، وتغييرات عام 2026، والقيود التي يجب معرفتها قبل اتخاذ القرار. ونختتم بالإجابة عن أسئلتكم."
            ],
            "outcomes": [
                "ما هو برنامج دومينيكا ولماذا يهم الأفغان",
                "خيارا الاستثمار ونظرة عامة على التكاليف",
                "إضافة الزوج والأبناء والوالدين إلى الطلب",
                "المدة التقريبية من تقديم الملف حتى استلام الجواز",
                "تغييرات 2026: المقابلة والزيارة الشخصية والقيود",
                "من يحق له التقديم وما هي الخطوة التالية"
            ],
            "speakers": [
                {
                    "name": "محمد برسلاني",
                    "title": "مستشار أول لبرامج الجنسية في دول الكاريبي",
                    "affiliation": "شريف جروب دبي"
                },
                {
                    "name": "مهدي يار أحمدي",
                    "title": "خبير برنامج جواز سفر دومينيكا",
                    "affiliation": "شريف جروب دبي"
                }
            ],
            "agenda": [
                {
                    "time": "0–5",
                    "topic": "ترحيب واستطلاع قصير",
                    "speaker": ""
                },
                {
                    "time": "5–10",
                    "topic": "تعريف بمجموعة شريف والمتحدثين",
                    "speaker": ""
                },
                {
                    "time": "10–40",
                    "topic": "المحتوى الرئيسي",
                    "speaker": ""
                },
                {
                    "time": "40–45",
                    "topic": "الخطوة التالية: استشارة خاصة مجانية وقائمة المستندات",
                    "speaker": ""
                },
                {
                    "time": "45–63",
                    "topic": "أسئلة وأجوبة مباشرة",
                    "speaker": ""
                },
                {
                    "time": "63–65",
                    "topic": "الخلاصة والجلسة القادمة",
                    "speaker": ""
                }
            ]
        },
        "zh": {
            "title": "阿富汗人的第二本护照：多米尼克入籍项目介绍",
            "excerpt": "免费在线讲座（波斯语）：多米尼克投资入籍项目是什么、为何对阿富汗人重要、哪些人可以申请。",
            "body": [
                "对许多阿富汗家庭而言，每一次出行都意味着数月的签证等待。多米尼克投资入籍项目是获得第二本护照的合法途径之一，且无需放弃阿富汗国籍。",
                "本场讲座中，谢里夫集团的专家将清晰、坦诚地介绍该项目：投资方式、家庭成员随附、大致办理周期、2026年的新变化，以及决定前必须了解的限制。最后为您现场答疑。"
            ],
            "outcomes": [
                "多米尼克项目是什么，为何对阿富汗人重要",
                "两种投资方式及费用概览",
                "配偶、子女及父母随附申请",
                "从递交申请到获得护照的大致周期",
                "2026年变化：面试、实地到访及限制",
                "谁可以申请，以及下一步该怎么做"
            ],
            "speakers": [
                {
                    "name": "穆罕默德·巴尔塞拉尼 (Mohammad Borsalani)",
                    "title": "加勒比公民身份项目高级顾问",
                    "affiliation": "Sharif Group 迪拜"
                },
                {
                    "name": "迈赫迪·亚拉赫马迪 (Mehdi Yarahmadi)",
                    "title": "多米尼克护照项目专家",
                    "affiliation": "Sharif Group 迪拜"
                }
            ],
            "agenda": [
                {
                    "time": "0–5",
                    "topic": "欢迎及简短投票",
                    "speaker": ""
                },
                {
                    "time": "5–10",
                    "topic": "介绍谢里夫集团及主讲嘉宾",
                    "speaker": ""
                },
                {
                    "time": "10–40",
                    "topic": "主要内容",
                    "speaker": ""
                },
                {
                    "time": "40–45",
                    "topic": "下一步：免费私人咨询与材料清单",
                    "speaker": ""
                },
                {
                    "time": "45–63",
                    "topic": "现场问答",
                    "speaker": ""
                },
                {
                    "time": "63–65",
                    "topic": "总结及下期预告",
                    "speaker": ""
                }
            ]
        },
        "outcomes": [
            "What the Dominica programme is and why it matters for Afghans",
            "The two investment options and an overview of costs",
            "Adding your spouse, children and parents to the application",
            "Approximate timeline from filing to passport",
            "2026 changes: interview, in-person visit and restrictions",
            "Who can apply and what the next step is"
        ],
        "agenda": [
            {
                "time": "0–5",
                "topic": "Welcome and a short poll",
                "speaker": ""
            },
            {
                "time": "5–10",
                "topic": "About Sharif Group and the speakers",
                "speaker": ""
            },
            {
                "time": "10–40",
                "topic": "Main content",
                "speaker": ""
            },
            {
                "time": "40–45",
                "topic": "Next step: free private consultation and checklist",
                "speaker": ""
            },
            {
                "time": "45–63",
                "topic": "Live Q&A",
                "speaker": ""
            },
            {
                "time": "63–65",
                "topic": "Summary and next session",
                "speaker": ""
            }
        ]
    },
    {
        "id": "WEB02",
        "slug": "dominica-from-decision-to-passport",
        "series": "dominica-pilot",
        "session_no": 2,
        "category": "Citizenship",
        "subcategory": "dominica",
        "start_utc": "2026-12-09T15:30:00Z",
        "date_confirmed": true,
        "duration_min": 65,
        "room_opens_min_before": 10,
        "event_status": "upcoming",
        "registration_open": true,
        "capacity": 100,
        "join_visibility": "registrants",
        "join_url": "",
        "language_code": "fa-prs",
        "utm_campaign": "dominica-pilot",
        "status_en": "published",
        "status_fa": "published",
        "status_ar": "published",
        "status_zh": "published",
        "speakers": [
            {
                "key": "expert",
                "photo": ""
            },
            {
                "key": "host",
                "photo": ""
            }
        ],
        "fa": {
            "title": "از تصمیم تا پاسپورت: مراحل، مدارک و منشأ پول",
            "excerpt": "مراحل پرونده، مدارک لازم (تذکره، پاسپورت، اسناد مالی)، اثبات و انتقال منشأ پول، آمادگی برای مصاحبه و ریز هزینه‌های کامل.",
            "body": [
                "جزئیات این جلسه پس از برگزاری جلسه اول تکمیل می‌شود."
            ],
            "outcomes": [
                "مراحل پرونده از ابتدا تا انتها",
                "مدارک لازم: تذکره، پاسپورت و اسناد مالی",
                "اثبات و انتقال منشأ پول",
                "آمادگی برای مصاحبه و ریز هزینه‌ها"
            ]
        },
        "en": {
            "title": "From Decision to Passport: Steps, Documents and Source of Funds",
            "excerpt": "The application steps, required documents (Tazkira, passport, financial records), proving and transferring source of funds, interview preparation and a full cost breakdown.",
            "body": [
                "Details will be completed after the first session."
            ],
            "outcomes": [
                "The application, step by step",
                "Documents: Tazkira, passport and financial records",
                "Proving and transferring source of funds",
                "Interview preparation and full costs"
            ]
        },
        "ar": {
            "title": "من القرار إلى الجواز: الخطوات والمستندات ومصدر الأموال",
            "excerpt": "مراحل الملف، والمستندات المطلوبة (التذكرة والجواز والسجلات المالية)، وإثبات مصدر الأموال وتحويلها، والاستعداد للمقابلة، وتفصيل كامل للتكاليف.",
            "body": [
                "ستُستكمل تفاصيل هذه الجلسة بعد انعقاد الجلسة الأولى."
            ],
            "outcomes": [
                "مراحل الملف خطوة بخطوة",
                "المستندات: التذكرة والجواز والسجلات المالية",
                "إثبات مصدر الأموال وتحويلها",
                "الاستعداد للمقابلة وتفصيل التكاليف"
            ]
        },
        "zh": {
            "title": "从决定到护照：流程、材料与资金来源",
            "excerpt": "申请流程、所需材料（身份证Tazkira、护照、财务文件）、资金来源证明与转账、面试准备及完整费用明细。",
            "body": [
                "本场详情将在第一场讲座后补充。"
            ],
            "outcomes": [
                "申请流程逐步解析",
                "材料：身份证、护照及财务文件",
                "资金来源证明与转账",
                "面试准备与完整费用"
            ]
        }
    },
    {
        "id": "WEB03",
        "slug": "dominica-your-questions-answered",
        "series": "dominica-pilot",
        "session_no": 3,
        "category": "Citizenship",
        "subcategory": "dominica",
        "start_utc": "2026-11-26T15:30:00Z",
        "date_confirmed": false,
        "duration_min": 65,
        "room_opens_min_before": 10,
        "event_status": "upcoming",
        "registration_open": false,
        "capacity": 100,
        "join_visibility": "registrants",
        "join_url": "",
        "language_code": "fa-prs",
        "utm_campaign": "dominica-pilot",
        "status_en": "published",
        "status_fa": "published",
        "status_ar": "published",
        "status_zh": "published",
        "speakers": [
            {
                "key": "expert",
                "photo": ""
            },
            {
                "key": "host",
                "photo": ""
            }
        ],
        "fa": {
            "title": "پرسش‌های شما، پاسخ‌های ما",
            "excerpt": "پاسخ به پرسش‌هایی که در جلسات قبل و فرم ثبت‌نام جمع شده: زندگی بعد از پاسپورت، سفر، بانک و خانواده.",
            "body": [
                "محتوای این جلسه کاملاً بر اساس پرسش‌های شما ساخته می‌شود. پرسش خود را هنگام ثبت‌نام بنویسید."
            ],
            "outcomes": [
                "زندگی بعد از گرفتن پاسپورت",
                "سفر و ویزا",
                "حساب بانکی",
                "خانواده و فرزندان"
            ]
        },
        "en": {
            "title": "Your Questions, Our Answers",
            "excerpt": "Answers to the questions collected in earlier sessions and the registration form: life after the passport, travel, banking and family.",
            "body": [
                "This session is built entirely on your questions. Add yours when you register."
            ],
            "outcomes": [
                "Life after the passport",
                "Travel and visas",
                "Banking",
                "Family and children"
            ]
        },
        "ar": {
            "title": "أسئلتكم، وإجاباتنا",
            "excerpt": "إجابات عن الأسئلة التي جُمعت في الجلسات السابقة ونموذج التسجيل: الحياة بعد الجواز، والسفر، والبنوك، والعائلة.",
            "body": [
                "تُبنى هذه الجلسة بالكامل على أسئلتكم. أضف سؤالك عند التسجيل."
            ],
            "outcomes": [
                "الحياة بعد الحصول على الجواز",
                "السفر والتأشيرات",
                "الحسابات المصرفية",
                "العائلة والأبناء"
            ]
        },
        "zh": {
            "title": "您的问题，我们来解答",
            "excerpt": "解答往期讲座及报名表中收集的问题：入籍后的生活、出行、银行与家庭。",
            "body": [
                "本场内容完全根据您的提问设计。报名时请留下您的问题。"
            ],
            "outcomes": [
                "获得护照后的生活",
                "出行与签证",
                "银行开户",
                "家庭与子女"
            ]
        }
    }
];

    const DEFAULT_SPEAKERS_BY_LANG = {
    en: [
      { name: "Mohammad Borsalani", title: "Senior Consultant, Caribbean Citizenship Programs", affiliation: "Sharif Group Dubai" },
      { name: "Mehdi Yarahmadi", title: "Dominica Passport Program Specialist", affiliation: "Sharif Group Dubai" }
    ],
    fa: [
      { name: "محمد برسلانی", title: "مشاور ارشد برنامه‌های شهروندی حوزه کارائیب", affiliation: "شریف گروپ دبی" },
      { name: "مهدی یاراحمدی", title: "کارشناس برنامه پاسپورت دومینیکا", affiliation: "شریف گروپ دبی" }
    ],
    ar: [
      { name: "محمد برسلاني", title: "مستشار أول لبرامج الجنسية في دول الكاريبي", affiliation: "شريف جروب دبي" },
      { name: "مهدي يار أحمدي", title: "خبير برنامج جواز سفر دومينيكا", affiliation: "شريف جروب دبي" }
    ],
    zh: [
      { name: "穆罕默德·巴尔塞拉尼 (Mohammad Borsalani)", title: "加勒比公民身份项目资深顾问", affiliation: "迪拜谢里夫集团" },
      { name: "迈赫迪·亚拉赫马迪 (Mehdi Yarahmadi)", title: "多米尼克护照项目专家", affiliation: "迪拜谢里夫集团" }
    ]
  };

  const isBorsalani = name => {
    if (!name || typeof name !== 'string') return false;
    return /bors[ae]lani|برسلان|巴尔塞拉尼/i.test(name);
  };

  const isYarahmadi = name => {
    if (!name || typeof name !== 'string') return false;
    return /yarahmad|یار\s*احمد|يار\s*أحمد|亚拉赫马迪/i.test(name);
  };

  const isExactDefaultSpeaker = (sp, idx) => {
    if (!sp || typeof sp !== 'object' || Array.isArray(sp)) return false;
    const spName = String(sp.name || '').trim();
    const spTitle = String(sp.title || sp.role || '').trim();
    const spAffil = String(sp.affiliation || '').trim();
    return Object.values(DEFAULT_SPEAKERS_BY_LANG).some(pair => {
      const def = pair[idx];
      if (!def) return false;
      return spName === def.name && (!spTitle || spTitle === def.title) && (!spAffil || spAffil === def.affiliation);
    });
  };

  const localizeSpeaker = (sp, targetLang, preferExplicit = false) => {
    if (!sp) return sp;
    const tgt = targetLang || (typeof lang !== 'undefined' ? lang : 'en') || 'en';
    const defs = DEFAULT_SPEAKERS_BY_LANG[tgt] || DEFAULT_SPEAKERS_BY_LANG.en;

    if (Array.isArray(sp)) {
      const [k] = sp;
      if (k === 'host') return null;
      if (k === 'expert' || isBorsalani(k)) return defs[0];
      if (k === 'expert2' || isYarahmadi(k)) return defs[1];
    }

    if (typeof sp === 'string') {
      if (isBorsalani(sp)) return defs[0];
      if (isYarahmadi(sp)) return defs[1];
      return { name: sp, title: '', affiliation: '' };
    }

    // If explicitly saved for this locale in CRM, preserve custom names/roles/affiliations verbatim
    // unless it is literally the unmodified default consultant tuple from another locale
    const name = String(sp.name || '');
    if (isBorsalani(name) && (!preferExplicit || isExactDefaultSpeaker(sp, 0))) {
      if (isExactDefaultSpeaker(sp, 0) || !preferExplicit) {
        const customTitle = sp.title || sp.role || '';
        const keepCustomTitle = customTitle && !Object.values(DEFAULT_SPEAKERS_BY_LANG).some(p => p[0] && p[0].title === customTitle);
        const customAffil = sp.affiliation || '';
        const keepCustomAffil = customAffil && !Object.values(DEFAULT_SPEAKERS_BY_LANG).some(p => p[0] && p[0].affiliation === customAffil);
        return {
          name: (preferExplicit && name) ? name : defs[0].name,
          title: keepCustomTitle ? customTitle : defs[0].title,
          affiliation: keepCustomAffil ? customAffil : defs[0].affiliation,
          note: sp.note || ''
        };
      }
    }
    if (isYarahmadi(name) && (!preferExplicit || isExactDefaultSpeaker(sp, 1))) {
      if (isExactDefaultSpeaker(sp, 1) || !preferExplicit) {
        const customTitle = sp.title || sp.role || '';
        const keepCustomTitle = customTitle && !Object.values(DEFAULT_SPEAKERS_BY_LANG).some(p => p[1] && p[1].title === customTitle);
        const customAffil = sp.affiliation || '';
        const keepCustomAffil = customAffil && !Object.values(DEFAULT_SPEAKERS_BY_LANG).some(p => p[1] && p[1].affiliation === customAffil);
        return {
          name: (preferExplicit && name) ? name : defs[1].name,
          title: keepCustomTitle ? customTitle : defs[1].title,
          affiliation: keepCustomAffil ? customAffil : defs[1].affiliation,
          note: sp.note || ''
        };
      }
    }
    return sp;
  };

  const localizeSpeakers = (list, targetLang, preferExplicit = false) => {
    const tgt = targetLang || (typeof lang !== 'undefined' ? lang : 'en') || 'en';
    if (!Array.isArray(list) || !list.length) {
      return (DEFAULT_SPEAKERS_BY_LANG[tgt] || DEFAULT_SPEAKERS_BY_LANG.en).slice();
    }
    return list
      .map(sp => localizeSpeaker(sp, tgt, preferExplicit))
      .filter(Boolean)
      .filter(sp => {
        if (Array.isArray(sp)) return sp[0] !== 'host';
        const roleStr = (((sp && sp.title) || '') + ' ' + ((sp && sp.role) || '') + ' ' + ((sp && sp.note) || '')).toLowerCase();
        return !roleStr.includes('host') && !roleStr.includes('مجری') && !roleStr.includes('مقدّم') && !roleStr.includes('主持人');
      });
  };

  function webinars() {
    let sourceList = null;
    if (typeof window.SGCMS_WEBINARS !== 'undefined' && Array.isArray(window.SGCMS_WEBINARS) && window.SGCMS_WEBINARS.length >= 1) {
      sourceList = window.SGCMS_WEBINARS;
    } else if (Array.isArray(BASE) && BASE.length >= 1) {
      sourceList = BASE;
    }
    if (!sourceList) {
      try {
        const liveStr = localStorage.getItem('sgcms_webinars_live') || localStorage.getItem('sgcms_webinars');
        if (liveStr) {
          const parsed = JSON.parse(liveStr);
          if (Array.isArray(parsed) && parsed.length >= 1 && parsed[0].en && parsed[0].en.title) {
            sourceList = parsed;
          }
        }
      } catch (e) {}
    }
    if (!sourceList || !sourceList.length) {
      sourceList = BASELINE_SESSIONS;
    }

    // Read ONLY schedule overrides (date/time & link) from sgcms_webinar_schedule when previewing
    let schedule = null;
    try {
      const isPreview = window.location.search.indexOf('preview=') !== -1 || window.location.search.indexOf('cms_preview') !== -1 || window.location.search.indexOf('cms_editor') !== -1;
      if (isPreview) {
        const schStr = localStorage.getItem('sgcms_webinar_schedule');
        if (schStr) schedule = JSON.parse(schStr);
      }
    } catch (e) {}

    const now = Date.now();
    const TWO_HOURS = 2 * 60 * 60 * 1000;

    const list = JSON.parse(JSON.stringify(sourceList)).map(w => {
      // 1. Apply overrides from CRM schedule if present (time, link, and reg_status)
      if (schedule && schedule.sessions && schedule.sessions[w.session_no]) {
        const sData = schedule.sessions[w.session_no];
        if (sData.status) w.event_status = sData.status;
        if (sData.start_utc) w.start_utc = sData.start_utc;
        if (typeof sData.join_url === 'string') w.join_url = sData.join_url.trim();
        if (typeof sData.duration_min !== 'undefined') w.duration_min = sData.duration_min;
        if (sData.reg_status) {
          w.reg_status = sData.reg_status;
          w.registration_open = (sData.reg_status === 'open');
        }
        let spList = null;
        if (Array.isArray(sData.speakers) && sData.speakers.length) {
          spList = sData.speakers;
        } else if (sData.speaker_name) {
          spList = [
            {
              name: sData.speaker_name,
              title: sData.speaker_role || 'Senior Consultant, Caribbean Citizenship Programs',
              affiliation: sData.speaker_affiliation || 'Sharif Group Dubai'
            }
          ];
          if (sData.speaker2_name) {
            spList.push({
              name: sData.speaker2_name,
              title: sData.speaker2_role || 'Dominica Passport Program Specialist',
              affiliation: sData.speaker2_affiliation || 'Sharif Group Dubai'
            });
          }
        }
        if (spList && spList.length) {
          w.speakers = spList;
          w.speakers_updated = true;
          ['en', 'fa', 'ar', 'zh'].forEach(lgCode => {
            if (!w[lgCode]) w[lgCode] = {};
            w[lgCode].speakers = localizeSpeakers(spList, lgCode);
          });
        }
      }
      if (!w.reg_status) {
        w.reg_status = w.registration_open ? 'open' : 'soon';
      }

      // 2. Compute dynamic time status & Auto-Expiry Lifecycle (preserve manual cancelled/postponed/ended)
      const liveWindow = Math.max(TWO_HOURS, (Number(w.duration_min) || 60) * 60000);
      if (w.event_status === 'cancelled' || w.event_status === 'postponed' || w.status === 'cancelled' || w.status === 'postponed') {
        w.event_status = w.event_status || w.status;
        if (w.event_status === 'cancelled') w.join_url = '';
      } else if (w.event_status === 'ended' || w.status === 'ended') {
        w.event_status = 'ended';
        w.join_url = '';
      } else if (!(DEMO && w.id === 'WEB01' && w.event_status === 'live')) {
        const startMs = Date.parse(w.start_utc);
        if (!isNaN(startMs)) {
          if (now > (startMs + liveWindow)) {
            // Rule: After session window (min 2 hours), link is automatically removed from public website
            w.event_status = 'ended';
            w.join_url = '';
          } else if (now >= startMs || w.event_status === 'live') {
            // Rule: During window, or when admin manually starts room early, session is live
            w.event_status = 'live';
          } else {
            // Upcoming
            w.event_status = 'upcoming';
          }
        }
      }
      w._statusComputed = true;

      return w;
    });

    // Automatic Sequential Transition & Registration Opening Cascade:
    // When active/previous session concludes (ended), the next upcoming session opens registration automatically.
    for (let i = 0; i < list.length; i++) {
      const curr = list[i];
      const prev = i > 0 ? list[i - 1] : null;

      if (curr.event_status === 'upcoming') {
        const hasPriorActive = list.slice(0, i).some(s => s.event_status === 'upcoming' || s.event_status === 'live');
        if (!hasPriorActive || (prev && prev.event_status === 'ended')) {
          if (curr.reg_status !== 'closed') {
            curr.registration_open = true;
            curr.reg_status = 'open';
          }
        }
      } else if (curr.event_status === 'ended' || curr.event_status === 'cancelled' || curr.event_status === 'postponed') {
        curr.registration_open = false;
        curr.reg_status = 'closed';
      }
    }

    return list;
  }
  const byslug = s => webinars().find(w => w.slug === s || (w.id && w.id.toLowerCase() === String(s).toLowerCase()) || ('session-' + w.session_no) === s);
  
  /* held (ended) | locked | soon | ready | cancelled | postponed */
  const linkState = w => {
    if (w.event_status === 'cancelled' || w.event_status === 'postponed') return w.event_status;
    if (w.event_status === 'ended') return 'held';
    if (!w._statusComputed) {
      const now = Date.now();
      const stTime = startOf(w).getTime();
      const liveWindow = Math.max(2 * 60 * 60 * 1000, (Number(w.duration_min) || 60) * 60000);
      if (!isNaN(stTime) && now > (stTime + liveWindow)) return 'held';
    }
    if (w.join_visibility !== 'public') return 'locked';
    return (w.join_url && String(w.join_url).trim()) ? 'ready' : 'soon';
  };
  const DEFAULT_OUTCOMES = {
    en: [
      "What the Dominica programme is and why it matters for Afghans",
      "The two investment options and an overview of costs",
      "Adding your spouse, children and parents to the application",
      "Approximate timeline from filing to passport",
      "2026 changes: interview, in-person visit and restrictions",
      "Who can apply and what the next step is"
    ],
    fa: [
      "برنامه دومینیکا چیست و چرا برای افغان‌ها اهمیت دارد",
      "دو گزینه سرمایه‌گذاری و هزینه‌ها به‌طور کلی",
      "افزودن همسر، فرزندان و والدین به پرونده",
      "زمان تقریبی از ثبت پرونده تا دریافت پاسپورت",
      "تغییرات ۲۰۲۶: مصاحبه، بازدید حضوری و محدودیت‌ها",
      "چه کسی می‌تواند درخواست بدهد و قدم بعدی چیست"
    ],
    ar: [
      "ما هو برنامج دومينيكا ولماذا يهم الأفغان",
      "خيارا الاستثمار ونظرة عامة على التكاليف",
      "إضافة الزوج والأبناء والوالدين إلى الطلب",
      "المدة التقريبية من تقديم الملف حتى استلام الجواز",
      "تغييرات 2026: المقابلة والزيارة الشخصية والقيود",
      "من يحق له التقديم وما هي الخطوة التالية"
    ],
    zh: [
      "多米尼克项目是什么，为何对阿富汗人重要",
      "两种投资方式及费用概览",
      "配偶、子女及父母随附申请",
      "从递交申请到获得护照的大致周期",
      "2026年变化：面试、实地到访及限制",
      "谁可以申请，以及下一步该怎么做"
    ]
  };
  const seriesMetaLoc = seriesId => {
    const meta = (typeof window !== 'undefined' && window.SGCMS_SERIES_META && typeof window.SGCMS_SERIES_META === 'object')
      ? window.SGCMS_SERIES_META
      : null;
    if (!meta || (seriesId && meta.series_id && meta.series_id !== seriesId)) return { cur: {}, en: {} };
    const locs = meta.locales && typeof meta.locales === 'object' ? meta.locales : {};
    const curLoc = locs[lang] && typeof locs[lang] === 'object' ? locs[lang] : {};
    const enLoc = locs.en && typeof locs.en === 'object' ? locs.en : {};
    return { cur: curLoc, en: enLoc };
  };
  const M = (seriesId, key, fallback) => {
    const { cur, en } = seriesMetaLoc(seriesId);
    const v = (cur && cur[key]) || (en && en[key]) || '';
    return (v && String(v).trim()) ? String(v) : fallback;
  };

  const C = w => {
    if (!w) return { title: '', excerpt: '', series_tag: '', speakers: [], outcomes: [], agenda: [], hasExplicitSpeakers: false };
    const cur = w[lang] || {};
    const en = w.en || {};
    const isPilotSeries = !w.series || w.series === 'dominica-pilot';
    const isS1 = isPilotSeries && (Number(w.session_no) === 1 || w.slug === 'dominica-second-passport-for-afghans');
    const defOutcomes = isS1 ? (DEFAULT_OUTCOMES[lang] || DEFAULT_OUTCOMES.en) : [];
    const rawOutcomes = (Array.isArray(cur.outcomes) && cur.outcomes.length)
      ? cur.outcomes
      : ((Array.isArray(en.outcomes) && en.outcomes.length) ? en.outcomes : (Array.isArray(w.outcomes) && w.outcomes.length ? w.outcomes : defOutcomes));
    const hasExplicitSpeakers = Array.isArray(cur.speakers) && cur.speakers.length > 0;
    return {
      title: cur.title || en.title || w.title || ('Session ' + w.session_no),
      excerpt: cur.excerpt || en.excerpt || w.excerpt || '',
      series_tag: cur.series_tag || en.series_tag || w.series_tag || '',
      body: (Array.isArray(cur.body) && cur.body.length) ? cur.body : (Array.isArray(en.body) && en.body.length ? en.body : (Array.isArray(w.body) ? w.body : [])),
      outcomes: rawOutcomes,
      agenda: (Array.isArray(cur.agenda) && cur.agenda.length) ? cur.agenda : ((Array.isArray(en.agenda) && en.agenda.length) ? en.agenda : (Array.isArray(w.agenda) && w.agenda.length ? w.agenda : null)),
      hasExplicitSpeakers,
      speakers: (() => {
        let rawSpeakers = [];
        if (hasExplicitSpeakers) {
          rawSpeakers = cur.speakers;
        } else if (Array.isArray(w.speakers) && w.speakers.length) {
          rawSpeakers = w.speakers;
        } else if (Array.isArray(en.speakers) && en.speakers.length) {
          rawSpeakers = en.speakers;
        }
        return localizeSpeakers(rawSpeakers, lang, hasExplicitSpeakers);
      })()
    };
  };
  const startOf = w => new Date(w.start_utc);

  /* featured(): 4-tier unified hero derivation engine (Phase 3D)
     Tier 1: Explicit admin override (if pinned and not ended)
     Tier 2: Currently LIVE session
     Tier 3: Earliest UPCOMING session
     Tier 4: Series concluded (all sessions ended)
  */
  const featured = () => {
    const all = webinars();
    if (!all || !all.length) return null;

    let pinnedNo = null;

    // Check window global first (public synchronization)
    if (typeof window.SGCMS_HERO_SESSION_NO === 'number' && window.SGCMS_HERO_SESSION_NO > 0) {
      pinnedNo = window.SGCMS_HERO_SESSION_NO;
    }

    // Check localStorage schedule override (admin simulation or local preview)
    try {
      const schStr = localStorage.getItem('sgcms_webinar_schedule');
      if (schStr) {
        const sch = JSON.parse(schStr);
        if (sch.active_session_no) pinnedNo = Number(sch.active_session_no);
      }
    } catch (e) {}

    // Tier 1: If admin pinned a session and that session is NOT ended, feature it
    if (pinnedNo) {
      const pinned = all.find(w => Number(w.session_no) === pinnedNo);
      if (pinned && pinned.event_status !== 'ended') {
        pinned._hero_source = 'pinned';
        return pinned;
      }
    }

    // Tier 2: Check for any currently LIVE session
    const live = all.find(w => w.event_status === 'live');
    if (live) {
      live._hero_source = 'live';
      return live;
    }

    // Tier 3: Earliest UPCOMING session
    const upcoming = all.find(w => w.event_status === 'upcoming');
    if (upcoming) {
      upcoming._hero_source = 'upcoming';
      return upcoming;
    }

    // Tier 4: All sessions have concluded
    const lastSession = all[all.length - 1];
    const concludedSession = Object.assign({}, lastSession, {
      all_ended: true,
      _hero_source: 'concluded'
    });
    return concludedSession;
  };

  /* ---------- shell: header / footer ---------- */
  function navItems() {
    const N = L().nav, p = prefix();
    return [
      { h: SITE + p + 'citizenshipbyinvestment/', l: N.citizenship, dd: 'cbi' },
      { h: SITE + p + 'residencybyinvestment/', l: N.residency, dd: 'rbi' },
      { h: SITE + p + 'realestate/', l: N.moreServices, dd: 'services' },
      { h: SITE + p + 'aboutus/', l: N.aboutUs, dd: 'about' },
      { h: SITE + p + 'contact/', l: N.contact },
      { h: SITE + p + 'blog/', l: N.blog },
      { h: `${SITE}${p}events/`, l: N.webinars, active: 1, isNew: 0 }
    ];
  }
  function headerHTML(staticCopy) {
    const N = L().nav, F = L().footer, p = prefix();
    const langs = LANGS.map(c => `<button type="button" data-lang="${c}" aria-current="${c === lang}"><span lang="${c}">${esc(I18N[c].meta.name)}</span><small>${c.toUpperCase()}</small></button>`).join('');

    return `<div class="header-inner">
      <div class="brand-group">
        <a class="brand" href="${SITE + p}" aria-label="Sharif Group"><img src="${LOGO}" alt="Sharif Group" width="50" height="56"></a>
        <span class="brand-sep" aria-hidden="true">|</span>
        <nav class="main-nav" aria-label="Main">
        <!-- Citizenship with Mega Menu -->
        <div class="nav-item has-dd" data-dd="cbi">
          <a class="nav-link caps" href="${SITE + p}citizenshipbyinvestment/">${esc(N.citizenship)} ${I.chev}</a>
          <div class="mega-menu" id="mm-cbi">
            <div class="mega-menu-inner">
              <div class="mm-side">
                <p class="mm-title">${N.cbiTitle || 'Citizenship By Investment'}</p>
                <a class="mm-all-btn caps" href="${SITE + p}citizenshipbyinvestment/">${esc(N.allCitizenship)}</a>
              </div>
              <div class="mm-col">
                <div class="mm-col-head caps">${esc(N.caribbeanPortfolios)}</div>
                <ul class="mm-list">
                  <li><a href="${SITE + p}programs/citizenshipbyinvestment/dominica/"><img src="https://flagcdn.com/dm.svg" alt="Dominica" width="48" height="32" class="flag-icon"><span>${esc(F.cbi?.dominica || 'Dominica | Passport')}</span></a></li>
                  <li><a href="${SITE + p}programs/citizenshipbyinvestment/stkitts/"><img src="https://flagcdn.com/kn.svg" alt="St. Kitts & Nevis" width="48" height="32" class="flag-icon"><span>${esc(F.cbi?.kitts || 'St. Kitts & Nevis | Passport')}</span></a></li>
                  <li><a href="${SITE + p}programs/citizenshipbyinvestment/antiguaandbarbuda/"><img src="https://flagcdn.com/ag.svg" alt="Antigua & Barbuda" width="48" height="32" class="flag-icon"><span>${esc(F.cbi?.antigua || 'Antigua & Barbuda | Passport')}</span></a></li>
                  <li><a href="${SITE + p}programs/citizenshipbyinvestment/stlucia/"><img src="https://flagcdn.com/lc.svg" alt="Saint Lucia" width="48" height="32" class="flag-icon"><span>${esc(F.cbi?.lucia || 'Saint Lucia | Passport')}</span></a></li>
                  <li><a href="${SITE + p}programs/citizenshipbyinvestment/grenada/"><img src="https://flagcdn.com/gd.svg" alt="Grenada" width="48" height="32" class="flag-icon"><span>${esc(F.cbi?.grenada || 'Grenada | Passport')}</span></a></li>
                </ul>
              </div>
              <div class="mm-col">
                <div class="mm-col-head caps mm-col-head--alt">${esc(N.globalPortfolios)}</div>
                <ul class="mm-list">
                  <li><a href="${SITE + p}programs/citizenshipbyinvestment/vanuatu/"><img src="https://flagcdn.com/vu.svg" alt="Vanuatu" width="48" height="32" class="flag-icon"><span>${esc(F.cbi?.vanuatu || 'Vanuatu | Passport')}</span></a></li>
                  <li><a href="${SITE + p}programs/citizenshipbyinvestment/sao-tome-and-principe/"><img src="https://flagcdn.com/st.svg" alt="São Tomé and Príncipe" width="48" height="32" class="flag-icon"><span>${esc(F.cbi?.saotome || 'São Tomé and Príncipe | Passport')}</span></a></li>
                  <li><a href="${SITE + p}programs/citizenshipbyinvestment/nauru/"><img src="https://flagcdn.com/nr.svg" alt="Republic of Nauru" width="48" height="32" class="flag-icon"><span>${esc(F.cbi?.nauru || 'Republic of Nauru | Passport')}</span></a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <span class="nav-sep" aria-hidden="true">|</span>

        <!-- Residency with Mega Menu -->
        <div class="nav-item has-dd" data-dd="rbi">
          <a class="nav-link caps" href="${SITE + p}residencybyinvestment/">${esc(N.residency)} ${I.chev}</a>
          <div class="mega-menu" id="mm-rbi">
            <div class="mega-menu-inner">
              <div class="mm-side">
                <p class="mm-title">${N.rbiTitle || 'Residency By Investment'}</p>
                <a class="mm-all-btn caps" href="${SITE + p}residencybyinvestment/">${esc(N.allResidency)}</a>
              </div>
              <div class="mm-col">
                <div class="mm-col-head caps">${esc(N.europeanPortfolios)}</div>
                <ul class="mm-list">
                  <li><a href="${SITE + p}programs/residencybyinvestment/portugal/"><img src="https://flagcdn.com/pt.svg" alt="Portugal" width="48" height="32" class="flag-icon"><span>${esc(F.rbi?.portugal || 'Portugal | Golden Visa')}</span></a></li>
                  <li><a href="${SITE + p}programs/residencybyinvestment/greece/"><img src="https://flagcdn.com/gr.svg" alt="Greece" width="48" height="32" class="flag-icon"><span>${esc(F.rbi?.greece || 'Greece | Golden Visa')}</span></a></li>
                </ul>
              </div>
              <div class="mm-col">
                <div class="mm-col-head caps mm-col-head--alt">${esc(N.americasUAE)}</div>
                <ul class="mm-list">
                  <li><a href="${SITE + p}programs/residencybyinvestment/panama/"><img src="https://flagcdn.com/pa.svg" alt="Panama" width="48" height="32" class="flag-icon"><span>${esc(F.rbi?.panama || 'Panama | Golden Visa')}</span></a></li>
                  <li><a href="${SITE + p}programs/residencybyinvestment/uae/"><img src="https://flagcdn.com/ae.svg" alt="UAE" width="48" height="32" class="flag-icon"><span>${esc(F.rbi?.uae || 'United Arab Emirates | Golden Visa')}</span></a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <span class="nav-sep" aria-hidden="true">|</span>

        <!-- Other Services with Mega Menu -->
        <div class="nav-item has-dd" data-dd="services">
          <a class="nav-link caps" href="${SITE + p}realestate/">${esc(N.moreServices)} ${I.chev}</a>
          <div class="mega-menu" id="mm-services">
            <div class="mega-menu-inner mm-cards-layout">
              <div class="mm-side">
                <p class="mm-title">${esc(N.moreServices)}</p>
                <a class="mm-all-btn caps" href="${SITE + p}realestate/">${esc(N.viewAllServices || 'View All Services')}</a>
              </div>
              <div class="mm-cards-grid">
                <a class="mm-card" href="${SITE + p}realestate/">
                  <img src="${imgRel('isdubairealestateago_3194a5.webp')}" alt="Real Estate">
                  <div class="mm-card-overlay"></div>
                  <span class="mm-card-title caps">${esc(N.realEstate)}</span>
                </a>
                <a class="mm-card" href="${SITE + p}educationaladvisory/">
                  <img src="${imgRel('photo-154133990719_46b647.webp')}" alt="Educational Advisory">
                  <div class="mm-card-overlay"></div>
                  <span class="mm-card-title caps">${esc(N.education)}</span>
                </a>
                <a class="mm-card" href="${SITE + p}socialresponsibility/">
                  <img src="${imgRel('photo-148852178799_7302db.webp')}" alt="Social Responsibility">
                  <div class="mm-card-overlay"></div>
                  <span class="mm-card-title caps">${esc(N.socialResp)}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
        <span class="nav-sep" aria-hidden="true">|</span>

        <!-- About Us with Mega Menu -->
        <div class="nav-item has-dd" data-dd="about">
          <a class="nav-link caps" href="${SITE + p}aboutus/">${esc(N.aboutUs)} ${I.chev}</a>
          <div class="mega-menu" id="mm-about">
            <div class="mega-menu-inner mm-cards-layout">
              <div class="mm-side">
                <p class="mm-title">${esc(N.corporateIdentity || 'Corporate Identity')}</p>
                <a class="mm-all-btn caps" href="${SITE + p}aboutus/">${esc(N.overview || 'Overview')}</a>
              </div>
              <div class="mm-cards-grid">
                <a class="mm-card" href="${SITE + p}aboutus/">
                  <img src="${imgRel('dubai-office-2.webp')}" alt="Sharif Group">
                  <div class="mm-card-overlay"></div>
                  <span class="mm-card-title caps">${esc(N.aboutSharif)}</span>
                </a>
                <a class="mm-card" href="${SITE + p}about-founder/">
                  <img src="${imgRel('founder-ali-sharif.webp')}" alt="Ali Sharif">
                  <div class="mm-card-overlay"></div>
                  <span class="mm-card-title caps">${esc(N.aboutFounder)}</span>
                </a>
                <a class="mm-card" href="${SITE + p}socialresponsibility/">
                  <img src="${imgRel('photo-148852178799_7302db.webp')}" alt="Social Responsibility">
                  <div class="mm-card-overlay"></div>
                  <span class="mm-card-title caps">${esc(N.socialResp)}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
        <span class="nav-sep" aria-hidden="true">|</span>

        <!-- Direct links -->
        <a class="nav-link caps" href="${SITE + p}contact/">${esc(N.contact)}</a>
        <span class="nav-sep" aria-hidden="true">|</span>
        <a class="nav-link caps" href="${SITE + p}blog/">${esc(N.blog)}</a>
        <span class="nav-sep" aria-hidden="true">|</span>
        <a class="nav-link caps is-active" href="${SITE + p}events/" aria-current="page">${esc(N.webinars)}</a>
      </nav>
      </div>

      <div class="header-actions">
        <a class="pill pill--bronze caps" href="${SITE + p}eligibilitychecker/">${esc(N.eligibilityChecker)}</a>
        <a class="pill caps" href="${SITE + p}contact/">${esc(N.bookConsultation)}</a>
        <div class="lang"${staticCopy ? '' : ' id="langBox"'}>
          <button class="lang-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="${esc(I18N[lang].meta.name)}">${I.globe}<span>${esc(L().meta.code)}</span>${I.chev}</button>
          <div class="lang-menu" role="menu">${langs}</div>
        </div>
        <button class="burger" type="button" aria-label="Menu" aria-expanded="false"${staticCopy ? '' : ' id="burger"'}>${I.menu}</button>
      </div></div>`;
  }
  /* ---------- footer with seamless video canvas crossfade ---------- */
  let footerCanvasAnimId = null;
  function initFooterCanvas() {
    if (footerCanvasAnimId) {
      cancelAnimationFrame(footerCanvasAnimId);
      footerCanvasAnimId = null;
    }
    const v1 = document.getElementById("footer-hidden-video");
    const v2 = document.getElementById("footer-hidden-video-2");
    const canvas = document.getElementById("footer-seamless-canvas");
    if (!v1 || !v2 || !canvas || canvas._hasCanvasEngine) return;
    canvas._hasCanvasEngine = true;
    if (window.innerWidth < 768 || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      canvas.style.display = 'none';
      return;
    }
    const ctx = canvas.getContext("2d", { alpha: false });

    let activeVideo = v1;
    let standbyVideo = v2;
    let crossfadeAlpha = 0;
    let isFading = false;
    let isFooterVisible = false;
    let v1Attached = false;
    let v2Attached = false;

    function resizeCanvas() {
      if (!canvas || !canvas.offsetWidth) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(canvas.offsetWidth * dpr);
      canvas.height = Math.floor(canvas.offsetHeight * dpr);
    }
    window.removeEventListener("resize", resizeCanvas);
    window.addEventListener("resize", resizeCanvas, { passive: true });
    resizeCanvas();

    function renderFrame() {
      if (!isFooterVisible) return;
      if (activeVideo.duration && activeVideo.currentTime >= activeVideo.duration - 1.2 && !isFading && standbyVideo && standbyVideo.readyState >= 2) {
        isFading = true;
        standbyVideo.currentTime = 0;
        standbyVideo.play().catch(() => {});
      }
      if (isFading) {
        crossfadeAlpha += 0.04;
        if (crossfadeAlpha >= 1) {
          crossfadeAlpha = 1;
          activeVideo.pause();
          let temp = activeVideo;
          activeVideo = standbyVideo;
          standbyVideo = temp;
          isFading = false;
          crossfadeAlpha = 0;
        }
      }
      ctx.globalAlpha = 1;
      if (activeVideo.readyState >= 2) {
        ctx.drawImage(activeVideo, 0, 0, canvas.width, canvas.height);
      }
      if (isFading && standbyVideo.readyState >= 2) {
        ctx.globalAlpha = crossfadeAlpha;
        ctx.drawImage(standbyVideo, 0, 0, canvas.width, canvas.height);
      }
      footerCanvasAnimId = requestAnimationFrame(renderFrame);
    }

    function prepareFooterVideo(v) {
      if (!v || v._videoHydrated) return;
      v._videoHydrated = true;
      v.classList.remove('hidden');
      v.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;opacity:0.001;pointer-events:none;z-index:-100;';
      v.muted = true;
      v.playsInline = true;
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.setAttribute('webkit-playsinline', '');
      v.preload = 'auto';
      const srcEl = v.querySelector('source');
      let rawSrc = srcEl ? (srcEl.getAttribute('src') || srcEl.getAttribute('data-src') || '') : (v.getAttribute('src') || v.getAttribute('data-src') || '');
      if (!rawSrc || rawSrc === 'none') rawSrc = FOOTER_VIDEO;
      if (srcEl) {
        srcEl.src = rawSrc;
        srcEl.setAttribute('src', rawSrc);
      }
      if (!v.src || !v.src.endsWith(rawSrc.replace(/^\//, ''))) {
        v.src = rawSrc;
      }
      try { v.load(); } catch (_) {}
    }

    function hydrateFooterVideos() {
      if (v1Attached) return;
      v1Attached = true;
      prepareFooterVideo(v1);
      v1.addEventListener('canplaythrough', () => {
        if (v2Attached) return;
        v2Attached = true;
        prepareFooterVideo(v2);
      }, { once: true });
    }

    [v1, v2].forEach(v => {
      v.addEventListener('ended', () => {
        if (activeVideo === v && (!standbyVideo || standbyVideo.readyState < 2)) {
          try {
            v.currentTime = 0;
            v.play().catch(() => {});
          } catch (_) {}
        }
      });
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isFooterVisible = entry.isIntersecting;
          if (isFooterVisible) {
            hydrateFooterVideos();
            activeVideo.play().catch(() => {});
            if (!footerCanvasAnimId) renderFrame();
          } else {
            activeVideo.pause();
            standbyVideo.pause();
            if (footerCanvasAnimId) {
              cancelAnimationFrame(footerCanvasAnimId);
              footerCanvasAnimId = null;
            }
          }
        });
      }, { rootMargin: '250px' });
      observer.observe(canvas.parentElement || canvas);
    } else {
      isFooterVisible = true;
      hydrateFooterVideos();
      activeVideo.play().catch(() => {});
      renderFrame();
    }
  }

  function footerHTML() {
    const F = L().footer, p = prefix();
    return `
      <!-- TOP GRADIENT FADE (CREAM INTO VIDEO) -->
      <div class="footer-top-fade"></div>

      <!-- VIDEO BACKGROUND WITH SEAMLESS CANVAS CROSSFADE -->
      <div class="footer-video-layer">
        <canvas id="footer-seamless-canvas"></canvas>
        <video id="footer-hidden-video" style="display:none" muted playsinline preload="none">
          <source data-src="${FOOTER_VIDEO}" type="video/mp4"/>
        </video>
        <video id="footer-hidden-video-2" style="display:none" muted playsinline preload="none">
          <source data-src="${FOOTER_VIDEO}" type="video/mp4"/>
        </video>
        <div class="footer-video-overlay"></div>
      </div>

      <!-- FOOTER CONTENT (MATCHING LIVE HOME PAGE FOOTER EXACTLY) -->
      <div class="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-16 relative z-30 [text-shadow:_0_1px_3px_rgb(0_0_0_/_80%)]">
        <!-- Col 1: Brand Info -->
        <div class="flex flex-col space-y-6 lg:col-span-1 foot-brand-col">
          <a class="flex items-center space-x-2 group cursor-pointer foot-brand-link" href="${SITE + p}">
            <img alt="Sharif Group Logo" class="h-14 w-auto group-hover:scale-105 transition-transform duration-300 foot-brand-logo" src="${FOOTER_LOGO}" loading="lazy" decoding="async"/>
            <div class="flex items-center space-x-2 translate-y-1.5 foot-brand-text-wrap">
              <div class="h-10 w-[1px] bg-neutral-500/50 foot-brand-divider"></div>
              <div class="flex flex-col justify-center font-serif text-white tracking-[0.2em] font-bold leading-tight group-hover:text-luxury-gold transition foot-brand-text">
                <span class="text-base uppercase">SHARIF</span>
                <span class="text-base uppercase">GROUP</span>
              </div>
            </div>
          </a>
          <div class="pt-2 foot-imc-wrap">
            <img alt="Investment Migration Council" class="h-10 w-auto brightness-0 invert object-contain foot-imc-logo" src="${IMC_LOGO}" loading="lazy" decoding="async"/>
          </div>
          <div class="text-xs text-neutral-300 space-y-3 pt-2 foot-contact-list">
            <p class="flex items-start"><i class="fa-solid fa-location-dot mt-1 mr-3 text-luxury-gold text-sm foot-ico"></i> <a class="hover:text-white transition" href="https://www.google.com/maps/place/SHARIF+GROUP/@25.1876327,55.2668163,21z/data=!4m6!3m5!1s0x3e5f694bf1864203:0x7f002413ffede264!8m2!3d25.1876174!4d55.26677!16s%2Fg%2F11k4ryw3_k?hl=en&entry=ttu&g_ep=EgoyMDI2MTExOC4xIKXMDSoASAFQAw%3D%3D" target="_blank" rel="noopener noreferrer"><span data-i18n="footer.address">${esc(F.address)}</span></a></p>
            <p class="flex items-center"><i class="fa-solid fa-phone mr-3 text-luxury-gold text-sm foot-ico"></i> <a class="hover:text-white transition ltr" href="tel:+97143578737">+971 4 357 8737</a></p>
            <p class="flex items-center"><i class="fa-solid fa-envelope mr-3 text-luxury-gold text-sm foot-ico"></i> <a class="hover:text-white transition ltr" href="mailto:contact@sharifgroup.ae">contact@sharifgroup.ae</a></p>
          </div>
          <!-- SOCIAL MEDIA LINKS BLOCK -->
          <div class="flex items-center space-x-3 pt-2 foot-social-list">
            <a class="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-luxury-gold hover:border-luxury-gold transition foot-social-btn" href="https://www.linkedin.com/company/sharif-group-uae/" rel="noopener noreferrer" target="_blank" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in text-xs"></i></a>
            <a class="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-luxury-gold hover:border-luxury-gold transition foot-social-btn" href="https://www.instagram.com/sharifgroup.uae" rel="noopener noreferrer" target="_blank" aria-label="Instagram"><i class="fa-brands fa-instagram text-xs"></i></a>
            <a class="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-luxury-gold hover:border-luxury-gold transition foot-social-btn" href="https://api.whatsapp.com/send?phone=97143578737" rel="noopener noreferrer" target="_blank" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp text-xs"></i></a>
            <a class="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-luxury-gold hover:border-luxury-gold transition foot-social-btn" href="mailto:contact@sharifgroup.ae" aria-label="Email"><i class="fa-solid fa-envelope text-xs"></i></a>
          </div>
        </div>

        <!-- Col 2: Quick Links -->
        <div class="foot-col">
          <p class="text-[11px] uppercase tracking-[0.2em] text-luxury-gold font-bold mb-6 foot-col-title mb-6" data-i18n="footer.quickLinks">${esc(F.quickLinks)}</p>
          <ul class="space-y-2.5 text-xs text-neutral-300 foot-link-list space-y-2.5">
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.home" href="${SITE + p}">${esc(F.home)}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.aboutSharif" href="${SITE + p}aboutus/">${esc(F.aboutSharif)}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.aboutAli" href="${SITE + p}about-founder/">${esc(F.aboutAli)}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.socialResp" href="${SITE + p}socialresponsibility/">${esc(F.socialResp)}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.citizenshipPrograms" href="${SITE + p}citizenshipbyinvestment/">${esc(F.citizenshipPrograms)}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.residencyPrograms" href="${SITE + p}residencybyinvestment/">${esc(F.residencyPrograms)}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.realEstate" href="${SITE + p}realestate/">${esc(F.realEstate)}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.educationalAdvisory" href="${SITE + p}educationaladvisory/">${esc(F.educationalAdvisory)}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.contactUs" href="${SITE + p}contact/">${esc(F.contactUs)}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.insightsBlog" href="${SITE + p}blog/">${esc(F.insightsBlog)}</a></li>
            <li><a class="hover:text-luxury-gold transition inline-flex items-center gap-1.5 foot-new-row" href="${SITE + p}events/"><span data-i18n="footer.webinars">${esc(F.webinars)}</span> </a></li>
            <li><a class="hover:text-luxury-gold transition inline-flex items-center gap-1.5 foot-new-row" href="${SITE + p}partners/"><span data-i18n="footer.partnerWithUs">${esc(F.partnerWithUs || 'Partner With Us')}</span> </a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.eligibilityChecker" href="${SITE + p}eligibilitychecker/">${esc(F.eligibilityChecker)}</a></li>
          </ul>
        </div>

        <!-- Col 3: Citizenship Programs -->
        <div class="foot-col">
          <p class="text-[11px] uppercase tracking-[0.2em] text-luxury-gold font-bold mb-4 foot-col-title mb-4" data-i18n="footer.citizenshipProgramsCol">${esc(F.citizenshipProgramsCol)}</p>
          <ul class="space-y-2 text-xs text-neutral-300 foot-link-list space-y-2">
            <li><a class="hover:text-luxury-gold transition" data-i18n="services.cbi.dominica" href="${SITE + p}programs/citizenshipbyinvestment/dominica/">${esc(F.cbi?.dominica || 'Dominica | Passport')}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="services.cbi.kitts" href="${SITE + p}programs/citizenshipbyinvestment/stkitts/">${esc(F.cbi?.kitts || 'St. Kitts & Nevis | Passport')}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="services.cbi.antigua" href="${SITE + p}programs/citizenshipbyinvestment/antiguaandbarbuda/">${esc(F.cbi?.antigua || 'Antigua & Barbuda | Passport')}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="services.cbi.lucia" href="${SITE + p}programs/citizenshipbyinvestment/stlucia/">${esc(F.cbi?.lucia || 'Saint Lucia | Passport')}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="services.cbi.grenada" href="${SITE + p}programs/citizenshipbyinvestment/grenada/">${esc(F.cbi?.grenada || 'Grenada | Passport')}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="services.cbi.vanuatu" href="${SITE + p}programs/citizenshipbyinvestment/vanuatu/">${esc(F.cbi?.vanuatu || 'Vanuatu | Passport')}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="services.cbi.saotome" href="${SITE + p}programs/citizenshipbyinvestment/sao-tome-and-principe/">${esc(F.cbi?.saotome || 'São Tomé and Príncipe | Passport')}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="services.cbi.nauru" href="${SITE + p}programs/citizenshipbyinvestment/nauru/">${esc(F.cbi?.nauru || 'Republic of Nauru | Passport')}</a></li>
          </ul>
        </div>

        <!-- Col 4: Residency & Other Services -->
        <div class="foot-col">
          <p class="text-[11px] uppercase tracking-[0.2em] text-luxury-gold font-bold mb-4 foot-col-title mb-4" data-i18n="footer.residencyProgramsCol">${esc(F.residencyProgramsCol)}</p>
          <ul class="space-y-2 text-xs text-neutral-300 mb-6 foot-link-list space-y-2 mb-6">
            <li><a class="hover:text-luxury-gold transition" data-i18n="services.rbi.portugal" href="${SITE + p}programs/residencybyinvestment/portugal/">${esc(F.rbi?.portugal || 'Portugal | Golden Visa')}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="services.rbi.greece" href="${SITE + p}programs/residencybyinvestment/greece/">${esc(F.rbi?.greece || 'Greece | Golden Visa')}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="services.rbi.panama" href="${SITE + p}programs/residencybyinvestment/panama/">${esc(F.rbi?.panama || 'Panama | Golden Visa')}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="services.rbi.uae" href="${SITE + p}programs/residencybyinvestment/uae/">${esc(F.rbi?.uae || 'United Arab Emirates | Golden Visa')}</a></li>
          </ul>
          <p class="text-[11px] uppercase tracking-[0.2em] text-luxury-gold font-bold mb-3 foot-col-title mb-3" data-i18n="footer.otherServices">${esc(F.otherServices)}</p>
          <ul class="space-y-2 text-xs text-neutral-300 foot-link-list space-y-2">
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.realEstate" href="${SITE + p}realestate/">${esc(F.realEstate)}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.educationalAdvisory" href="${SITE + p}educationaladvisory/">${esc(F.educationalAdvisory)}</a></li>
          </ul>
        </div>

        <!-- Col 5: Legal Frameworks -->
        <div class="foot-col">
          <p class="text-[11px] uppercase tracking-[0.2em] text-luxury-gold font-bold mb-6 foot-col-title mb-6" data-i18n="footer.legalFrameworks">${esc(F.legalFrameworks)}</p>
          <ul class="space-y-3 text-xs text-neutral-300 foot-link-list space-y-3">
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.privacyPolicy" href="${SITE + p}privacypolicy/">${esc(F.privacyPolicy)}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.termsOfUse" href="${SITE + p}termsofuse/">${esc(F.termsOfUse)}</a></li>
            <li><a class="hover:text-luxury-gold transition" data-i18n="footer.cookiePolicy" href="${SITE + p}cookiepolicy/">${esc(F.cookiePolicy)}</a></li>
          </ul>
        </div>
      </div>

      <!-- Foot Bottom Bar -->
      <div class="max-w-7xl mx-auto px-6 pt-8 border-t border-neutral-700/50 text-[11px] text-neutral-400 font-light relative z-30 foot-bottom-bar">
        <div class="flex flex-col md:flex-row justify-between items-center gap-4 foot-bottom-inner">
          <p data-i18n="footer.allRightsReserved">${esc(F.allRightsReserved)}</p>
          <p class="text-xs foot-credit">
            <span data-i18n="footer.designedBy">${esc(F.designedBy)}</span> <a class="font-bold hover:underline text-white dmb-link" href="https://www.digitalmediabombay.com" target="_blank" rel="noopener noreferrer">Digital Media <span class="text-[#e4aa25]">Bombay</span></a>
          </p>
        </div>
      </div>`;
  }

  function renderShell() {
    const M = L().meta, F = L().footer, N = L().nav, p = prefix();
    document.documentElement.lang = lang;
    document.documentElement.dir = M.dir;
    document.body.classList.remove('lang-en', 'lang-ar', 'lang-fa', 'lang-zh');
    document.body.classList.add('font-sans', 'antialiased', 'lang-' + lang);
    if ($('#demoBar')) {
      if (DEMO) {
        $('#demoBar').style.display = 'block';
        $('#demoBar').innerHTML = `<strong>${esc(t('common.demoStrong'))}</strong>${esc(t('common.demoText'))}`;
      } else {
        $('#demoBar').style.display = 'none';
      }
    }
    const skipEl = $('.skip');
    if (skipEl) skipEl.textContent = t('common.skip');
    if (typeof window.mountUniversalNavbar === 'function') {
      window.mountUniversalNavbar('#main-header, #siteHeader');
      if ($('#drawer')) $('#drawer').style.display = 'none';
    } else if ($('#siteHeader')) {
      $('#siteHeader').innerHTML = headerHTML(false);
      $('#drawer').innerHTML = `
      <!-- Mobile Language Selector -->
      <div class="drawer-lang-section">
        <div class="drawer-lang-head">
          <span>Language / اللغة</span>
          ${I.globe}
        </div>
        <div class="drawer-lang-grid">
          ${LANGS.map(c => `<button type="button" class="drawer-lang-btn${c === lang ? ' is-active' : ''}" data-lang="${c}">${esc(I18N[c].meta.name)}</button>`).join('')}
        </div>
      </div>

      <!-- Top Action Assessment -->
      <div class="drawer-top-cta">
        <a class="drawer-btn-outline caps" href="${SITE + p}eligibilitychecker/">${esc(N.eligibilityAssessment || N.eligibilityChecker)}</a>
      </div>

      <!-- Navigation Accordions & Links -->
      <nav class="drawer-nav">
        <!-- Dual Citizenship Accordion -->
        <div class="drawer-acc" id="acc-cbi">
          <button type="button" class="drawer-acc-btn">
            <span class="caps">${esc(N.dualCitizenship)}</span>
            ${I.chev}
          </button>
          <div class="drawer-acc-body">
            <a class="drawer-acc-all caps" href="${SITE + p}citizenshipbyinvestment/">${esc(N.allCitizenship)}</a>
            <a href="${SITE + p}programs/citizenshipbyinvestment/dominica/">${esc(F.cbi?.dominica || 'Dominica | Passport')}</a>
            <a href="${SITE + p}programs/citizenshipbyinvestment/stkitts/">${esc(F.cbi?.kitts || 'St. Kitts & Nevis | Passport')}</a>
            <a href="${SITE + p}programs/citizenshipbyinvestment/antiguaandbarbuda/">${esc(F.cbi?.antigua || 'Antigua & Barbuda | Passport')}</a>
            <a href="${SITE + p}programs/citizenshipbyinvestment/stlucia/">${esc(F.cbi?.lucia || 'Saint Lucia | Passport')}</a>
            <a href="${SITE + p}programs/citizenshipbyinvestment/grenada/">${esc(F.cbi?.grenada || 'Grenada | Passport')}</a>
            <a href="${SITE + p}programs/citizenshipbyinvestment/vanuatu/">${esc(F.cbi?.vanuatu || 'Vanuatu | Passport')}</a>
            <a href="${SITE + p}programs/citizenshipbyinvestment/sao-tome-and-principe/">${esc(F.cbi?.saotome || 'São Tomé and Príncipe | Passport')}</a>
            <a href="${SITE + p}programs/citizenshipbyinvestment/nauru/">${esc(F.cbi?.nauru || 'Republic of Nauru | Passport')}</a>
          </div>
        </div>

        <!-- Global Residency Accordion -->
        <div class="drawer-acc" id="acc-rbi">
          <button type="button" class="drawer-acc-btn">
            <span class="caps">${esc(N.globalResidency)}</span>
            ${I.chev}
          </button>
          <div class="drawer-acc-body">
            <a class="drawer-acc-all caps" href="${SITE + p}residencybyinvestment/">${esc(N.allResidency)}</a>
            <a href="${SITE + p}programs/residencybyinvestment/portugal/">${esc(F.rbi?.portugal || 'Portugal | Golden Visa')}</a>
            <a href="${SITE + p}programs/residencybyinvestment/greece/">${esc(F.rbi?.greece || 'Greece | Golden Visa')}</a>
            <a href="${SITE + p}programs/residencybyinvestment/panama/">${esc(F.rbi?.panama || 'Panama | Golden Visa')}</a>
            <a href="${SITE + p}programs/residencybyinvestment/uae/">${esc(F.rbi?.uae || 'United Arab Emirates | Golden Visa')}</a>
          </div>
        </div>

        <!-- Other Services Section -->
        <div class="drawer-group">
          <span class="drawer-group-title caps">${esc(N.moreServices)}</span>
          <a href="${SITE + p}realestate/">${esc(N.realEstate)}</a>
          <a href="${SITE + p}educationaladvisory/">${esc(N.education)}</a>
          <a href="${SITE + p}socialresponsibility/">${esc(N.socialResp)}</a>
        </div>

        <!-- Sharif Group / Company Links -->
        <div class="drawer-group">
          <span class="drawer-group-title caps">Sharif Group</span>
          <a href="${SITE + p}aboutus/">${esc(N.aboutSharif)}</a>
          <a href="${SITE + p}about-founder/">${esc(N.aboutFounder)}</a>
          <a href="${SITE + p}socialresponsibility/">${esc(N.socialResp)}</a>
          <a href="${SITE + p}blog/">${esc(N.blog)}</a>
          <a href="${SITE + p}events/" class="is-active">${esc(N.webinars)}</a>
          <a href="${SITE + p}contact/">${esc(N.contact)}</a>
        </div>
      </nav>

      <!-- Bottom Consultation Pill -->
      <div class="drawer-bottom-cta">
        <a class="drawer-btn-solid caps" href="${SITE + p}contact/">${esc(N.bookConsultation)}</a>
      </div>

      <div class="drawer-contact-info">
        <p>+971 4 357 8737 • contact@sharifgroup.ae</p>
      </div>`;
    }
    const footerEl = document.getElementById('siteFooter') || document.querySelector('footer');
    if (footerEl) {
      const hasSsrFooter = !!footerEl.querySelector('.max-w-7xl, [data-i18n="footer.quickLinks"]');
      if (!hasSsrFooter) {
        footerEl.innerHTML = footerHTML();
      }
      if (typeof window.sgApplySsrOverrides === 'function') {
        window.sgApplySsrOverrides(footerEl);
      }
    }
    initFooterCanvas();
    if (typeof window.updateWhatsAppWidget === 'function') {
      try { window.updateWhatsAppWidget(); } catch (e) {}
    }
    document.title = (routeName() === 'list' ? M.title : document.title);
    const metaDescEl = $('meta[name="description"]');
    if (metaDescEl) metaDescEl.setAttribute('content', M.description);
    bindShell();
    renderDemoPanel();
  }
  function bindShell() {
    const box = $('#langBox');
    if (box) {
      const btn = $('.lang-btn', box);
      btn.addEventListener('click', e => { e.stopPropagation(); const o = box.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
      $$('[data-lang]', box).forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
    }
    const dr = $('#drawer');
    const bg = $('#burger');
    if (bg && dr) {
      bg.addEventListener('click', () => {
        dr.style.top = Math.max(0, $('#siteHeader').getBoundingClientRect().bottom) + 'px';
        const o = dr.classList.toggle('open');
        bg.setAttribute('aria-expanded', o);
        bg.innerHTML = o ? I.x : I.menu;
      });
      // Language selector inside mobile drawer
      $$('.drawer-lang-btn', dr).forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
      // Accordions inside mobile drawer
      $$('.drawer-acc-btn', dr).forEach(b => {
        b.addEventListener('click', () => {
          const acc = b.closest('.drawer-acc');
          if (acc) acc.classList.toggle('is-open');
        });
      });
      // Auto-close drawer on internal link click
      $$('a[href^="#"]', dr).forEach(a => {
        a.addEventListener('click', () => {
          dr.classList.remove('open');
          bg.setAttribute('aria-expanded', 'false');
          bg.innerHTML = I.menu;
        });
      });
    }
    // Desktop hover & click handling for mega menus with smooth grace period
    let mmTimer = null;
    const closeAllMegaMenus = () => {
      clearTimeout(mmTimer);
      $$('.has-dd').forEach(d => d.classList.remove('is-open'));
    };

    $$('.has-dd').forEach(item => {
      const link = $('.nav-link', item);
      const menu = $('.mega-menu', item);

      // On mouseenter nav trigger
      item.addEventListener('mouseenter', () => {
        if (window.innerWidth >= 1024) {
          clearTimeout(mmTimer);
          $$('.has-dd').forEach(d => { if (d !== item) d.classList.remove('is-open'); });
          item.classList.add('is-open');
        }
      });

      // On mouseleave nav trigger -> wait 250ms before closing
      item.addEventListener('mouseleave', () => {
        if (window.innerWidth >= 1024) {
          clearTimeout(mmTimer);
          mmTimer = setTimeout(closeAllMegaMenus, 250);
        }
      });

      // Keep menu open when mouse moves over the dropdown content
      if (menu) {
        menu.addEventListener('mouseenter', () => {
          if (window.innerWidth >= 1024) {
            clearTimeout(mmTimer);
            item.classList.add('is-open');
          }
        });
        menu.addEventListener('mouseleave', () => {
          if (window.innerWidth >= 1024) {
            clearTimeout(mmTimer);
            mmTimer = setTimeout(closeAllMegaMenus, 250);
          }
        });
      }

      // Click to toggle on desktop
      if (link) {
        link.addEventListener('click', e => {
          if (window.innerWidth >= 1024) {
            const isOpen = item.classList.contains('is-open');
            closeAllMegaMenus();
            if (!isOpen) {
              e.preventDefault();
              item.classList.add('is-open');
            }
          }
        });
      }
    });

    document.addEventListener('click', e => {
      if (!e.target.closest('.has-dd')) {
        closeAllMegaMenus();
      }
      if (box && !e.target.closest('#langBox')) {
        box.classList.remove('open');
        const btn = $('.lang-btn', box);
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });
  }
  function setLang(c) {
    if (!LANGS.includes(c)) return;
    lang = c; store.set(K.lang, c);
    if (window.location.protocol === 'file:') {
      const u = new URL(location.href); u.searchParams.set('lang', c); history.replaceState(null, '', u);
      renderShell(); route();
    } else {
      const r = parseRoute();
      let targetPath = (c === 'en' ? '' : '/' + c) + '/events/';
      if (r.slug) {
        targetPath += r.slug + '/';
        if (r.page === 'thanks') targetPath += 'thanks/';
      }
      window.location.href = targetPath + (DEMO ? '?demo=1' : '');
    }
  }

  /* ---------- shared components ---------- */
  function statusBadge(w) {
    const s = w.event_status;
    if (s === 'live') return `<span class="badge badge--live"><span class="dot"></span>${esc(t('status.live'))}</span>`;
    if (s === 'ended') return `<span class="badge badge--muted">${esc(t('status.ended'))}</span>`;
    if (s === 'postponed' || s === 'cancelled') return `<span class="badge badge--muted">${esc(t('status.' + s))}</span>`;
    if (w.reg_status === 'closed') {
      return `<span class="badge badge--muted" style="border-color:rgba(239,68,68,0.3);color:#ef4444;background:rgba(239,68,68,0.08)"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="display:inline-block;vertical-align:middle;margin-right:4px"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>${esc(t('status.regClosed') || 'Registration closed')}</span>`;
    }
    if (w.reg_status === 'open' || w.registration_open) {
      return `<a href="${pageUrl(w)}#register" class="badge badge--gold badge--link" title="${esc(t('status.regOpen'))}">${esc(t('status.regOpen'))}</a>`;
    }
    return `<span class="badge badge--muted">${esc(t('status.soon'))}</span>`;
  }
  function countdownHTML(w, light) {
    return `<div class="countdown${light ? ' countdown--light' : ''}" data-cd="${w.start_utc}" aria-label="${esc(t('list.startsIn'))}">
      ${['d', 'h', 'm', 's'].map(u => `<div class="cd-cell"><div class="cd-num" data-u="${u}">--</div><div class="cd-lbl">${esc(t('cd.' + u))}</div></div>`).join('')}</div>`;
  }
  const ZH_TZ_CITY = {
    'Calcutta': '加尔各答', 'Kolkata': '加尔各答', 'Shanghai': '上海', 'Beijing': '北京',
    'Chongqing': '重庆', 'Hong Kong': '香港', 'Taipei': '台北', 'Macau': '澳门',
    'Tokyo': '东京', 'Seoul': '首尔', 'Singapore': '新加坡', 'Kuala Lumpur': '吉隆坡',
    'Bangkok': '曼谷', 'Jakarta': '雅加达', 'London': '伦敦', 'Paris': '巴黎',
    'Berlin': '柏林', 'Zurich': '苏黎世', 'New York': '纽约', 'Los Angeles': '洛杉矶',
    'Chicago': '芝加哥', 'Toronto': '多伦多', 'Vancouver': '温哥华', 'Sydney': '悉尼',
    'Melbourne': '墨尔本', 'Karachi': '卡拉奇', 'Tashkent': '塔什干', 'Riyadh': '利雅得',
    'Doha': '多哈', 'Muscat': '马斯喀特', 'Kuwait': '科威特', 'Tehran': '德黑兰'
  };
  function formatTzCityName(tzId) {
    const raw = String(tzId || '').split('/').pop().replace(/_/g, ' ');
    if (lang === 'zh') {
      return ZH_TZ_CITY[raw] || raw;
    }
    return raw;
  }
  function tzHTML(w, light) {
    const d = startOf(w);
    const rows = [['kabul', TZ.kabul], ['dubai', TZ.dubai], ['istanbul', TZ.istanbul]];
    const known = Object.values(TZ).includes(userTZ);
    let h = rows.map(([k, z]) => `<div class="tz-row${z === userTZ ? ' is-you' : ''}"><span class="tz-city">${esc(t('tz.' + k))}${z === userTZ ? ' · ' + esc(t('tz.you')) : ''}</span><span class="tz-time">${tm(d, z)}</span></div>`).join('');
    if (userTZ && !known) h += `<div class="tz-row is-you"><span class="tz-city">${esc(t('tz.you'))} <small class="ltr">(${esc(formatTzCityName(userTZ))})</small></span><span class="tz-time">${tm(d, userTZ)} · ${esc(dShort(d, userTZ))}</span></div>`;
    return `<div class="tz-list${light ? ' tz-list--light' : ''}">${h}</div>`;
  }
  function dateLine(w) {
    const d = startOf(w);
    const solar = lang === 'fa' ? ` · ${dSolar(d, TZ.kabul)}` : '';
    const sample = (!w.date_confirmed && DEMO) ? `<small>${esc(t('common.sample'))}</small>` : '';
    return `<div class="date-line">${esc(dLong(d, TZ.kabul))}${esc(solar)}${sample}</div>`;
  }
  function joinAction(w, light) {
    const st = linkState(w), live = w.event_status === 'live';
    const opens = new Date(startOf(w).getTime() - w.room_opens_min_before * 60000);
    if (st === 'cancelled') return `<div class="held${light ? ' held--light' : ''}"><div class="notice-ico"><i class="fa-solid fa-ban text-red-500"></i></div><div><strong>${esc(t('status.cancelled') || 'Cancelled')}</strong><p class="notice-desc">${esc(t('status.cancelledNote') || 'This session has been cancelled.')}</p></div></div>`;
    if (st === 'postponed') return `<div class="held${light ? ' held--light' : ''}"><div class="notice-ico"><i class="fa-solid fa-clock text-amber-500"></i></div><div><strong>${esc(t('status.postponed') || 'Postponed')}</strong><p class="notice-desc">${esc(t('status.postponedNote') || 'This session has been postponed to a future date.')}</p></div></div>`;
    if (st === 'held') return `<div class="held${light ? ' held--light' : ''}"><div class="notice-ico"><i class="fa-regular fa-circle-check"></i></div><div><strong>${esc(t('detail.heldTitle'))}</strong><p class="notice-desc">${esc(t('detail.heldText'))}</p></div></div>`;
    if (st === 'locked') return `<div class="locked${light ? ' locked--light' : ''}"><div class="notice-ico"><i class="fa-solid fa-lock"></i></div><div><strong>${esc(t('detail.lockedTitle'))}</strong><p class="notice-desc">${esc(t('detail.lockedText'))}</p></div></div>`;
    if (st === 'soon') return `<div class="soon-wrap"><span class="btn btn--soon${light ? ' btn--soon-light' : ''} btn--block" role="status"><i class="fa-regular fa-clock"></i><span>${esc(t('detail.linkSoon'))}</span></span><p class="note"><i class="fa-solid fa-link"></i><span>${esc(t('detail.linkSoonNote'))}</span></p></div>`;
    return `<a class="btn btn--bronze btn--block" href="${esc(w.join_url)}" data-join target="_blank" rel="noopener"><i class="fa-solid fa-video"></i><span>${esc(live ? t('detail.joinNow') : t('detail.joinBtn'))}</span></a>
      ${live ? '' : `<p class="note"><i class="fa-regular fa-clock"></i><span>${esc(t('detail.roomOpens', { time: tm(opens, TZ.kabul) }))}</span></p>`}`;
  }
  const CANONICAL_ORIGIN = 'https://sharifgroup.ae';
  const canonicalUrl = w => `${CANONICAL_ORIGIN}/${prefix()}events/${w.slug}/`.replace(/([^:])\/\/+/g, '$1/');
  const pageUrl = w => (window.location.protocol === 'file:' ? canonicalUrl(w) : `/${prefix()}events/${w.slug}/`.replace(/\/+/g, '/'));
  const waShare = w => `https://wa.me/?text=${encodeURIComponent(C(w).title + ' — ' + canonicalUrl(w))}`;

  function webinarImg(sessionNo) {
    const num = Number(sessionNo) || 1;
    const imgName = 'web_' + (((num - 1) % 4) + 1) + '.webp';
    if (window.location.protocol === 'file:') {
      if (window.location.pathname.includes('/fa/') || window.location.pathname.includes('/ar/') || window.location.pathname.includes('/zh/')) return '../../assets/images/' + imgName;
      if (window.location.pathname.includes('/webinars') || window.location.pathname.includes('/events')) return '../assets/images/' + imgName;
      return 'assets/images/' + imgName;
    }
    return window.location.pathname.includes('/sharif-webinars-demo/') ? ('assets/images/' + imgName) : ('/assets/images/' + imgName);
  }

  const HERO_BG_IMAGES = ['web_1.webp', 'web_2.webp', 'web_3.webp', 'web_4.webp'];
  function heroSlideshowHTML() {
    const basePath = (window.location.protocol === 'file:')
      ? (window.location.pathname.includes('/fa/') || window.location.pathname.includes('/ar/') || window.location.pathname.includes('/zh/') ? '../../assets/images/' : (window.location.pathname.includes('/webinars') || window.location.pathname.includes('/events') ? '../assets/images/' : 'assets/images/'))
      : (window.location.pathname.includes('/sharif-webinars-demo/') ? 'assets/images/' : '/assets/images/');
    return `
    <div class="hero-slides-wrapper" aria-hidden="true">
      ${HERO_BG_IMAGES.map((img, i) => `
        <div class="hero-slide${i === 0 ? ' is-active' : ''}" style="background-image: url('${basePath + img}');"></div>
      `).join('')}
    </div>
    <div class="hero-overlay" aria-hidden="true"></div>`;
  }

  let heroSlideshowTimer = null;
  function initHeroSlideshow() {
    if (heroSlideshowTimer) {
      clearInterval(heroSlideshowTimer);
      heroSlideshowTimer = null;
    }
    const slides = $$('.hero-slide');
    if (!slides.length) return;
    let current = 0;
    heroSlideshowTimer = setInterval(() => {
      slides[current].classList.remove('is-active');
      current = (current + 1) % slides.length;
      slides[current].classList.add('is-active');
    }, 4500);
  }

  /* ---------- LIST PAGE (Luxury Redesign + Dynamic Admin Data) ---------- */
  const SESSION_LANG_LABELS = {
    fa: { en: 'Persian', fa: 'فارسی', ar: 'الفارسية', zh: '波斯语' },
    en: { en: 'English', fa: 'انگلیسی', ar: 'الإنجليزية', zh: '英语' },
    ar: { en: 'Arabic', fa: 'عربی', ar: 'العربية', zh: '阿拉伯语' },
    zh: { en: 'Chinese', fa: 'چینی', ar: 'الصينية', zh: '中文' }
  };
  function sessionLanguageLabel(w) {
    const code = String((w && w.language_code) || 'fa').toLowerCase();
    return (SESSION_LANG_LABELS[code] && SESSION_LANG_LABELS[code][lang]) || t('common.lang');
  }
  function humanizeSeriesId(seriesId) {
    return String(seriesId || '')
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, ch => ch.toUpperCase())
      .trim();
  }
  function splitEditorialTitle(rawTitle) {
    const str = String(rawTitle || '').trim();
    const colonIdx = str.search(/[:：]/);
    if (colonIdx > 2 && colonIdx < str.length - 3) {
      const head = str.slice(0, colonIdx + 1);
      const sub = str.slice(colonIdx + 1).trim();
      return `${esc(head)} <br /><span class="italic text-[#C5A880] font-serif font-normal">${esc(sub)}</span>`;
    }
    return esc(str);
  }
  function renderEmHeading(rawHtml, tone, defaultEmStr) {
    const cls = tone === 'light'
      ? 'italic text-[#786142] font-serif font-normal'
      : 'italic text-[#C5A880] font-serif font-normal';
    let str = String(rawHtml || '').trim();
    if (!/<em>/i.test(str) && defaultEmStr && /<em>/i.test(defaultEmStr)) {
      const strippedDef = String(defaultEmStr).replace(/<\/?em>/gi, '').trim();
      if (str === strippedDef) {
        str = String(defaultEmStr);
      }
    }
    if (/<em>/i.test(str)) {
      return str.replace(/([\s\S]*?)<em>([\s\S]*?)<\/em>([\s\S]*)/i, (_, before, inner, after) =>
        `${esc(before)}<span class="${cls}">${esc(inner)}</span>${esc(after)}`
      );
    }
    // Style trailing word in editorial gold italic for clean multi-word plain headings
    const spIdx = str.lastIndexOf(' ');
    if (spIdx > 0 && spIdx < str.length - 1) {
      return `${esc(str.slice(0, spIdx + 1))}<span class="${cls}">${esc(str.slice(spIdx + 1))}</span>`;
    }
    return esc(str);
  }
  function eventStatusPill(w, asHeroLink) {
    const s = w.event_status;
    if (s === 'live') {
      return `<span class="px-3.5 py-1 rounded-full bg-red-500/20 border border-red-400/50 text-red-200 text-[10px] font-bold uppercase tracking-widest inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-red-400 animate-pulse"></span>${esc(t('status.live'))}</span>`;
    }
    if (s === 'ended') {
      return `<span class="px-4 py-1.5 rounded-full border border-white/15 text-neutral-300 bg-white/5 text-[10px] font-bold uppercase tracking-widest">${esc(t('status.ended'))}</span>`;
    }
    if (s === 'postponed' || s === 'cancelled') {
      return `<span class="px-4 py-1.5 rounded-full border border-amber-400/35 text-amber-200 bg-amber-500/10 text-[10px] font-bold uppercase tracking-widest">${esc(t('status.' + s))}</span>`;
    }
    if (w.reg_status === 'closed') {
      return `<span class="px-4 py-1.5 rounded-full border border-red-400/35 text-red-200 bg-red-500/10 text-[10px] font-bold uppercase tracking-widest">${esc(t('status.regClosed') || 'Registration closed')}</span>`;
    }
    if (w.reg_status === 'open' || w.registration_open) {
      const label = `<i class="fa-solid fa-circle text-[7px] me-1.5 align-middle animate-pulse"></i>${esc(t('status.regOpen'))}`;
      if (asHeroLink) {
        return `<a href="${pageUrl(w)}#register" class="px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-500 hover:text-neutral-950 transition-colors" title="${esc(t('status.regOpen'))}">${label}</a>`;
      }
      return `<span class="service-view-badge px-4 py-2 rounded-full border border-luxury-gold text-luxury-gold bg-luxury-gold/15 text-[10px] font-bold uppercase tracking-widest transition-all duration-300">${label}</span>`;
    }
    return `<span class="service-view-badge px-4 py-2 rounded-full border border-white/15 text-neutral-400 text-[10px] font-bold uppercase tracking-widest transition-all duration-300">${esc(t('status.soon'))}</span>`;
  }
  function renderListCountdown(w) {
    return `<div class="grid grid-cols-4 gap-2.5" id="event-countdown" data-cd="${esc(w.start_utc)}" aria-label="${esc(t('list.startsIn'))}">
      ${['d', 'h', 'm', 's'].map(u => `<div class="bg-[#050B14]/80 border border-luxury-gold/30 rounded-xl p-3 text-center">
        <span class="cd-num block font-serif text-xl sm:text-2xl font-bold text-white" data-u="${u}">--</span>
        <span class="block text-[9px] uppercase tracking-wider text-luxury-gold font-semibold mt-0.5">${esc(t('cd.' + u))}</span>
      </div>`).join('')}
    </div>`;
  }
  function renderListTimezones(w) {
    const d = startOf(w);
    const rows = [['kabul', TZ.kabul], ['dubai', TZ.dubai], ['istanbul', TZ.istanbul]];
    const known = Object.values(TZ).includes(userTZ);
    let h = rows.map(([k, z]) => {
      const isYou = z === userTZ;
      return `<div class="flex items-center justify-between text-xs py-2 px-3.5 rounded-xl ${isYou ? 'bg-luxury-gold/15 border border-luxury-gold/40' : 'bg-white/[0.03] border border-white/10'}">
        <span class="${isYou ? 'text-white font-semibold' : 'text-neutral-300 font-medium'}"><i class="fa-regular fa-clock text-luxury-gold me-2"></i>${esc(t('tz.' + k))}${isYou ? ' · ' + esc(t('tz.you')) : ''}</span>
        <span class="font-mono font-bold ${isYou ? 'text-luxury-gold' : 'text-white'} ltr">${tm(d, z)}</span>
      </div>`;
    }).join('');
    if (userTZ && !known) {
      h += `<div class="flex items-center justify-between text-xs py-2.5 px-3.5 rounded-xl bg-luxury-gold/15 border border-luxury-gold/40">
        <span class="text-white font-semibold"><i class="fa-solid fa-location-dot text-luxury-gold me-2"></i>${esc(t('tz.you'))} <small class="text-luxury-gold font-normal ltr">(${esc(formatTzCityName(userTZ))})</small></span>
        <span class="font-mono font-bold text-luxury-gold ltr">${tm(d, userTZ)} · ${esc(dShort(d, userTZ))}</span>
      </div>`;
    }
    return `<div class="space-y-2 pt-1">
      <span class="block text-[9px] uppercase font-bold tracking-[0.25em] text-neutral-400 mb-2">${esc(t('list.localTimesLabel') || 'LOCAL SESSION TIMES')}</span>
      ${h}
    </div>`;
  }
  function viewList() {
    const all = webinars();
    const f = featured();
    if (!all || !all.length || !f) return viewNotFound();

    const fc = C(f), d = startOf(f);
    const st = linkState(f);
    const live = f.event_status === 'live';
    const isSeriesConcluded = Boolean(f.all_ended);

    // Dynamic series resolver (works cleanly for any series/session count from Admin)
    const activeSeriesId = f.series || (typeof window.SGCMS_ACTIVE_SERIES === 'string' ? window.SGCMS_ACTIVE_SERIES : (all[0] && all[0].series) || 'dominica-pilot');
    let series = all.filter(w => !w.series || w.series === activeSeriesId);
    if (!series.length) series = all;

    const solarSuffix = lang === 'fa' ? ` · ${dSolar(d, TZ.kabul)}` : '';
    const dateMainText = `${dLong(d, TZ.kabul)}${solarSuffix}`;
    const featImg = f.image || webinarImg(f.session_no);
    const featLangLabel = sessionLanguageLabel(f);
    const heroEyebrow = M(activeSeriesId, 'eyebrow', t('list.eyebrow'));
    const heroMainTitle = M(activeSeriesId, 'hero_title', t('list.title'));
    const heroSubDisplay = M(activeSeriesId, 'hero_sub', t('list.heroSub') || t('list.sub'));
    const heroLedeDisplay = M(activeSeriesId, 'lede', t('list.lede'));
    const seriesTagDisplay = M(activeSeriesId, 'series_tag', fc.series_tag || t('list.seriesTag'));
    const upTitleDisplay = M(activeSeriesId, 'up_title', t('list.upTitle'));
    const seriesTitleDisplay = M(activeSeriesId, 'series_title', f.series_title || (activeSeriesId === 'dominica-pilot' ? t('list.seriesTitle') : (fc.series_tag || humanizeSeriesId(activeSeriesId))));
    const seriesBaseText = M(activeSeriesId, 'series_text', activeSeriesId === 'dominica-pilot' ? t('list.seriesText') : seriesTagDisplay);
    const seriesPromptText = M(activeSeriesId, 'series_prompt', t('list.seriesPrompt') || '');
    const seriesSubText = `${seriesBaseText} ${seriesPromptText}`.trim();
    const ctaBadgeDisplay = M(activeSeriesId, 'cta_badge', t('list.ctaBadge') || 'PRIVATE 1-ON-1 ADVISORY');
    const customCtaTitle = M(activeSeriesId, 'cta_title', '');
    const ctaTextDisplay = M(activeSeriesId, 'cta_text', t('list.ctaText'));
    const ctaBtnDisplay = M(activeSeriesId, 'cta_btn', t('list.ctaBtn'));

    const customHeroTitle = M(activeSeriesId, 'hero_title', '');
    document.title = (customHeroTitle && customHeroTitle !== t('list.title')) ? `${customHeroTitle} | Sharif Group Dubai` : L().meta.title;
    return `
    <!-- HERO SECTION -->
    <section class="relative min-h-[55vh] flex flex-col justify-center items-center text-center px-4 sm:px-6 bg-neutral-950 border-b border-neutral-800 overflow-hidden pt-36 pb-24">
      <div class="absolute inset-0 z-0">
        ${HERO_BG_IMAGES.map((img, i) => `
          <div class="hero-slide contact-hero-slide absolute inset-0 bg-cover bg-center transition-opacity duration-1000${i === 0 ? ' is-active' : ''}"
            style="background-image: linear-gradient(rgba(11,15,20,0.52), rgba(11,15,20,0.68)), url('${imgRel(img)}');"></div>
        `).join('')}
      </div>
      <div class="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-transparent to-neutral-950/50 z-0 pointer-events-none"></div>

      <div class="relative z-10 max-w-4xl mx-auto space-y-4">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-neutral-900/80 border border-luxury-gold/40 text-luxury-gold text-[10px] uppercase font-bold tracking-[0.25em] shadow-lg">
          <i class="fa-solid fa-video text-xs"></i> <span>${esc(heroEyebrow)}</span>
        </div>
        <h1 class="font-serif text-white font-normal tracking-tight drop-shadow-xl text-5xl sm:text-7xl md:text-8xl py-1 sm:py-2">
          <span class="contact-hero-glow font-serif text-5xl sm:text-7xl md:text-8xl">${esc(heroMainTitle)}</span>
        </h1>
        <p class="founder-hero-subtitle font-serif text-base sm:text-xl text-neutral-300 italic font-normal mt-2 sm:mt-3">
          ${esc(heroSubDisplay)}
        </p>
        <p class="founder-hero-desc text-xs sm:text-sm text-neutral-300 font-light max-w-2xl mx-auto leading-relaxed pt-2">
          ${esc(heroLedeDisplay)}
        </p>
        <div class="pt-4 flex flex-wrap items-center justify-center gap-3">
          <button type="button" data-scroll-target="next-session"
            class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-neutral-900/85 border border-luxury-gold/50 text-luxury-gold text-[11px] font-bold uppercase tracking-[0.22em] hover:bg-luxury-gold hover:text-neutral-950 transition-all duration-300 shadow-lg cursor-pointer">
            <span>${esc(t('list.nextSessionBtn') || t('list.nextEyebrow'))}</span> <i class="fa-solid fa-arrow-down text-xs"></i>
          </button>
          <button type="button" data-scroll-target="upcoming-sessions"
            class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/15 text-neutral-200 text-[11px] font-bold uppercase tracking-[0.22em] hover:border-luxury-gold hover:text-luxury-gold transition-all duration-300 shadow-lg cursor-pointer">
            <span>${esc(t('list.allSessionsBtn') || 'View Series')}</span> <i class="fa-solid fa-calendar-days text-xs"></i>
          </button>
        </div>
      </div>
    </section>

    <!-- SECTION 1: FEATURED NEXT LIVE SESSION -->
    <section class="py-20 px-4 sm:px-6 bg-white border-b border-neutral-200/60 scroll-mt-24" id="next-session">
      <div class="max-w-7xl mx-auto">
        <article class="events-featured-card relative rounded-[2.5rem] overflow-hidden border border-white/10 bg-[#070E1A] shadow-2xl p-8 sm:p-12 lg:p-14 neon-card-hover group">
          <div class="events-featured-bg absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105 pointer-events-none"
            style="background-image: url('${esc(featImg)}');"></div>
          <div class="events-featured-scrim absolute inset-0 pointer-events-none"></div>

          <div class="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <!-- Left Column -->
            <div class="lg:col-span-7 space-y-6 text-left rtl:text-right">
              ${isSeriesConcluded
                ? `
                <div class="flex flex-wrap items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-luxury-gold/20 text-luxury-gold border border-luxury-gold/40 flex items-center justify-center text-sm shadow-md icon-hover-box">
                    <i class="fa-regular fa-clock"></i>
                  </div>
                  <span class="text-[10px] font-bold uppercase tracking-[0.25em] text-luxury-gold">
                    ${esc(t('list.concludedEyebrow', { n: n(series.length), total: n(series.length) }))}
                  </span>
                  <span class="px-3.5 py-1 rounded-full border border-luxury-gold/40 bg-luxury-gold/15 text-luxury-gold text-[10px] font-bold uppercase tracking-widest">
                    ${esc(t('list.concludedBadge'))}
                  </span>
                </div>
                <h2 class="font-serif text-3xl sm:text-4xl xl:text-5xl font-bold text-white leading-tight">
                  ${splitEditorialTitle(fc.title || t('list.concludedTitle'))}
                </h2>
                <div class="w-16 h-[2px] bg-[#C5A880]"></div>
                <p class="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed max-w-2xl">
                  ${esc(fc.excerpt || t('list.concludedDesc'))}
                </p>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div class="about-feature-box px-3.5 py-3 rounded-xl backdrop-blur-md flex items-center gap-2.5">
                    <div class="feature-icon-pill w-8 h-8 rounded-lg bg-[#C5A880]/15 text-luxury-gold border border-luxury-gold/30 flex items-center justify-center text-xs shrink-0"><i class="fa-solid fa-circle-check"></i></div>
                    <span class="text-xs text-white font-medium">${esc(t('list.concludedCompleteChip'))}</span>
                  </div>
                  <div class="about-feature-box px-3.5 py-3 rounded-xl backdrop-blur-md flex items-center gap-2.5">
                    <div class="feature-icon-pill w-8 h-8 rounded-lg bg-[#C5A880]/15 text-luxury-gold border border-luxury-gold/30 flex items-center justify-center text-xs shrink-0"><i class="fa-solid fa-microphone"></i></div>
                    <span class="text-xs text-white font-medium">${esc(featLangLabel)}</span>
                  </div>
                  <div class="about-feature-box px-3.5 py-3 rounded-xl backdrop-blur-md flex items-center gap-2.5">
                    <div class="feature-icon-pill w-8 h-8 rounded-lg bg-[#C5A880]/15 text-luxury-gold border border-luxury-gold/30 flex items-center justify-center text-xs shrink-0"><i class="fa-solid fa-headset"></i></div>
                    <span class="text-xs text-white font-medium">${esc(t('list.concludedAdvisoryChip'))}</span>
                  </div>
                </div>
                <div class="pt-2 flex flex-wrap items-center gap-4">
                  <a href="${SITE + prefix()}contact/"
                    class="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#786142] text-white text-xs font-bold uppercase tracking-widest hover:bg-luxury-gold transition duration-300 shadow-xl cursor-pointer">
                    <i class="fa-solid fa-comments text-xs"></i>
                    <span>${esc(t('list.concludedConsultBtn'))}</span>
                  </a>
                  <a href="${pageUrl(f)}"
                    class="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-white/5 border border-white/20 text-white text-xs font-bold uppercase tracking-widest hover:border-luxury-gold hover:text-luxury-gold transition duration-300 cursor-pointer">
                    <span>${esc(t('list.details'))}</span>
                    <i class="fa-solid fa-arrow-up-right-from-square text-xs rtl-flip"></i>
                  </a>
                </div>
                `
                : `
                <div class="flex flex-wrap items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-luxury-gold/20 text-luxury-gold border border-luxury-gold/40 flex items-center justify-center text-sm shadow-md icon-hover-box">
                    <i class="fa-solid fa-star"></i>
                  </div>
                  <span class="text-[10px] font-bold uppercase tracking-[0.25em] text-luxury-gold">
                    ${esc(t('list.nextEyebrow'))} · ${esc(t('common.sessionN', { n: pad2(f.session_no) }))}
                  </span>
                  ${eventStatusPill(f, true)}
                </div>

                <h2 class="font-serif text-3xl sm:text-4xl xl:text-5xl font-bold text-white leading-tight">
                  ${splitEditorialTitle(fc.title)}
                </h2>

                <div class="w-16 h-[2px] bg-[#C5A880]"></div>

                <p class="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed max-w-2xl">
                  ${esc(fc.excerpt)}
                </p>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <div class="about-feature-box px-3.5 py-3 rounded-xl backdrop-blur-md flex items-center gap-2.5">
                    <div class="feature-icon-pill w-8 h-8 rounded-lg bg-[#C5A880]/15 text-luxury-gold border border-luxury-gold/30 flex items-center justify-center text-xs shrink-0">
                      <i class="fa-regular fa-clock"></i>
                    </div>
                    <span class="text-xs text-white font-medium">${esc(t('common.min', { n: n(f.duration_min) }))}</span>
                  </div>
                  <div class="about-feature-box px-3.5 py-3 rounded-xl backdrop-blur-md flex items-center gap-2.5">
                    <div class="feature-icon-pill w-8 h-8 rounded-lg bg-[#C5A880]/15 text-luxury-gold border border-luxury-gold/30 flex items-center justify-center text-xs shrink-0">
                      <i class="fa-solid fa-microphone"></i>
                    </div>
                    <span class="text-xs text-white font-medium">${esc(featLangLabel)}</span>
                  </div>
                  <div class="about-feature-box px-3.5 py-3 rounded-xl backdrop-blur-md flex items-center gap-2.5">
                    <div class="feature-icon-pill w-8 h-8 rounded-lg bg-[#C5A880]/15 text-luxury-gold border border-luxury-gold/30 flex items-center justify-center text-xs shrink-0">
                      <i class="fa-solid fa-mobile-screen"></i>
                    </div>
                    <span class="text-xs text-white font-medium">${esc(t('list.noInstall'))}</span>
                  </div>
                  <div class="about-feature-box px-3.5 py-3 rounded-xl backdrop-blur-md flex items-center gap-2.5">
                    <div class="feature-icon-pill w-8 h-8 rounded-lg bg-[#C5A880]/15 text-luxury-gold border border-luxury-gold/30 flex items-center justify-center text-xs shrink-0">
                      <i class="fa-solid fa-circle-check"></i>
                    </div>
                    <span class="text-xs text-white font-medium">${esc(t('common.free'))}</span>
                  </div>
                </div>

                <div class="pt-2 flex flex-wrap items-center gap-4">
                  ${st === 'ready' ? `<a href="${esc(f.join_url)}" data-join target="_blank" rel="noopener"
                    class="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-emerald-600 text-white text-xs font-bold uppercase tracking-widest hover:bg-emerald-500 transition duration-300 shadow-xl cursor-pointer">
                    <i class="fa-solid fa-video text-xs"></i>
                    <span>${esc(live ? (t('detail.joinNow') || t('list.join')) : t('list.join'))}</span>
                  </a>` : ''}
                  ${st === 'soon' && !f.registration_open ? `<span class="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/5 border border-dashed border-luxury-gold/50 text-luxury-gold text-xs font-bold uppercase tracking-wider" role="status">
                    <i class="fa-regular fa-clock"></i><span>${esc(t('detail.linkSoon'))}</span>
                  </span>` : ''}
                  ${st === 'held' ? `<span class="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-red-500/10 border border-red-400/35 text-red-300 text-xs font-bold uppercase tracking-wider" role="status">
                    <i class="fa-regular fa-circle-xmark"></i><span>${esc(t('detail.heldTitle'))}</span>
                  </span>` : ''}
                  ${st === 'cancelled' || st === 'postponed' ? `<span class="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl ${st === 'cancelled' ? 'bg-red-500/10 border border-red-400/35 text-red-300' : 'bg-amber-500/10 border border-amber-400/35 text-amber-200'} text-xs font-bold uppercase tracking-wider" role="status">
                    <i class="fa-solid ${st === 'cancelled' ? 'fa-ban' : 'fa-clock'}"></i><span>${esc(t('status.' + st))}</span>
                  </span>` : ''}
                  ${f.registration_open && st !== 'held' && st !== 'cancelled' && st !== 'postponed' ? `<a href="${pageUrl(f)}#register"
                    class="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#786142] text-white text-xs font-bold uppercase tracking-widest hover:bg-luxury-gold transition duration-300 shadow-xl cursor-pointer">
                    <span>${esc(t('detail.registerNowBtn'))}</span>
                    <i class="fa-solid fa-arrow-right text-xs rtl-flip"></i>
                  </a>` : ''}
                  <a href="${pageUrl(f)}"
                    class="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-white/5 border border-white/20 text-white text-xs font-bold uppercase tracking-widest hover:border-luxury-gold hover:text-luxury-gold transition duration-300 cursor-pointer">
                    <span>${esc(t('list.details'))}</span>
                    <i class="fa-solid fa-arrow-up-right-from-square text-xs rtl-flip"></i>
                  </a>
                </div>
                `
              }
            </div>

            <!-- Right Column: Date, Countdown & Timezones Panel -->
            <div class="lg:col-span-5">
              <div class="about-feature-box event-schedule-panel p-6 sm:p-8 rounded-3xl backdrop-blur-md space-y-6 text-left rtl:text-right">
                ${isSeriesConcluded
                  ? `
                  <div class="space-y-3">
                    <span class="block text-[9px] uppercase font-bold tracking-[0.25em] text-luxury-gold">${esc(t('list.concludedSideTitle'))}</span>
                    <p class="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">${esc(t('list.concludedSideDesc'))}</p>
                  </div>
                  `
                  : `
                  <div class="border-b border-white/10 pb-4 space-y-1">
                    <span class="block text-[9px] uppercase font-bold tracking-[0.25em] text-luxury-gold">${esc(t('list.whenTitle'))}</span>
                    <p class="font-serif text-xl sm:text-2xl font-bold text-white">${esc(dateMainText)}</p>
                    <p class="text-xs text-neutral-400 font-light">${esc(t('list.liveWebinarDesc'))}</p>
                  </div>
                  ${st === 'cancelled' || st === 'postponed'
                    ? `<div class="rounded-xl ${st === 'cancelled' ? 'bg-red-500/10 border border-red-400/30' : 'bg-amber-500/10 border border-amber-400/30'} p-4 space-y-1">
                        <span class="block text-[10px] font-bold uppercase tracking-widest ${st === 'cancelled' ? 'text-red-300' : 'text-amber-300'}">${esc(t('status.' + st))}</span>
                        <p class="text-xs text-neutral-300 leading-relaxed">${esc(t('status.' + st + 'Note') || '')}</p>
                      </div>`
                    : st === 'held'
                      ? `<div class="rounded-xl bg-red-500/10 border border-red-400/30 p-4 space-y-1">
                          <span class="block text-[10px] font-bold uppercase tracking-widest text-red-300">${esc(t('detail.heldTitle'))}</span>
                          <p class="text-xs text-neutral-300 leading-relaxed">${esc(t('detail.heldText'))}</p>
                        </div>`
                      : (live
                          ? `<div class="rounded-xl bg-red-500/15 border border-red-400/40 p-4 flex items-center gap-3">
                              <span class="w-3 h-3 rounded-full bg-red-400 animate-pulse shrink-0"></span>
                              <span class="text-xs font-bold uppercase tracking-widest text-white">${esc(t('detail.liveBanner'))}</span>
                            </div>`
                          : `<div class="space-y-2.5">
                              <span class="block text-[9px] uppercase font-bold tracking-[0.25em] text-luxury-gold">${esc(t('list.startsIn'))}</span>
                              ${renderListCountdown(f)}
                            </div>`
                        )
                  }
                  ${st === 'cancelled' || st === 'postponed' ? '' : renderListTimezones(f)}
                  `
                }
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- SECTION 2: UPCOMING SESSIONS (HOVER/TAP EXPAND ACCORDION CARDS) -->
    <section class="py-24 px-6 bg-[#050B14] border-b border-neutral-800 scroll-mt-24" id="upcoming-sessions">
      <div class="max-w-6xl mx-auto space-y-12">
        <div class="text-center max-w-3xl mx-auto space-y-3">
          <span class="text-xs font-bold uppercase tracking-[0.3em] text-[#C5A880] flex items-center justify-center gap-2">
            <i class="fa-solid fa-sparkles text-[10px]"></i>
            <span>${esc(seriesTagDisplay)}</span>
          </span>
          <h2 class="font-serif text-3xl md:text-5xl font-bold text-white leading-tight">
            ${renderEmHeading(upTitleDisplay, 'dark', t('list.upTitle'))}
          </h2>
          <div class="w-16 h-[2px] bg-[#C5A880] mx-auto mt-2"></div>
          <p class="text-xs md:text-sm text-neutral-400 font-light leading-relaxed">
            ${esc(seriesSubText)}
          </p>
        </div>

        <div class="max-w-5xl mx-auto rounded-2xl bg-[#091222] border border-luxury-gold/30 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold flex items-center justify-center text-lg shrink-0">
              <i class="fa-solid fa-passport"></i>
            </div>
            <div class="text-left rtl:text-right">
              <span class="block text-[9px] uppercase font-bold tracking-[0.2em] text-luxury-gold">${esc(seriesTagDisplay)}</span>
              <h3 class="font-serif text-lg sm:text-xl font-bold text-white">${esc(seriesTitleDisplay)}</h3>
            </div>
          </div>
          <span class="px-4 py-1.5 rounded-full bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold text-[10px] font-bold uppercase tracking-widest shrink-0">
            ${esc(t('common.free'))} · ${esc(t('common.online'))} · ${esc(featLangLabel)}
          </span>
        </div>

        <div class="space-y-4 max-w-5xl mx-auto" id="sessions-accordion-container">
          ${series.map((w, idx) => sessionAccordionCard(w, idx)).join('')}
        </div>
      </div>
    </section>

    <!-- SECTION 3: HOW TO JOIN LIVE (SCROLL-SYNCED TIMELINE + PRIVACY STRIP) -->
    <section class="py-24 px-6 bg-[#FAF6EE] relative overflow-hidden border-b border-neutral-200/60 scroll-mt-36" id="sec-timeline">
      <!-- Subtle Sharif Group Monogram Watermark Background -->
      <div class="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden="true">
        <img src="${imgRel('logo.svg')}" alt="" class="select-none object-contain"
          style="width: clamp(320px, 48vw, 680px); max-width: 88%; height: auto; opacity: 0.085; filter: sepia(0.15) contrast(0.9);" />
      </div>

      <div class="max-w-5xl mx-auto space-y-16 relative z-10">
        <div class="text-center space-y-4 relative">
          <span class="text-xs font-bold uppercase tracking-[0.3em] text-luxury-gold flex items-center justify-center gap-2">
            <i class="fa-regular fa-clock"></i> <span>${esc(t('list.howItWorksBadge') || t('list.timelineEyebrow'))}</span>
          </span>
          <h2 class="font-serif text-3xl md:text-5xl font-bold text-neutral-900 leading-tight">
            ${renderEmHeading(t('list.howTitle'), 'light')}
          </h2>
          <div class="w-16 h-[2px] bg-[#C5A880] mx-auto"></div>
          <p class="text-xs md:text-sm text-neutral-600 font-light max-w-xl mx-auto leading-relaxed">
            ${esc(t('list.howSub'))}
          </p>
        </div>

        <div class="relative pt-8 pb-12" id="timeline-track">
          <div id="timeline-central-line" class="absolute left-1/2 top-0 w-[2px] bg-[#786142]/30 transform -translate-x-1/2 block"></div>

          <div class="flex absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 transition-all duration-150 ease-out pointer-events-none items-center justify-center top-0"
            id="central-passport-node">
            <div class="w-12 h-12 rounded-full overflow-hidden shadow-2xl border-2 border-amber-400 bg-neutral-900 ring-4 ring-amber-400/30 flex items-center justify-center text-luxury-gold text-base">
              <i class="fa-solid fa-play ms-0.5"></i>
            </div>
          </div>

          <div class="space-y-24 relative z-10">
            ${t('list.steps').map((s, i) => {
              const stepNum = i + 1;
              const isOdd = (stepNum % 2 !== 0);
              const stepTips = t('list.stepTips') || [];
              const tipText = stepTips[i] || '';
              const stepPrefix = t('list.stepPrefix') || 'STEP';
              const stepLabel = lang === 'zh' ? `${stepPrefix} ${pad2(stepNum)} 步` : `${stepPrefix} ${pad2(stepNum)}`;
              const contentHtml = `
                <span class="font-serif font-bold text-xs sm:text-sm tracking-[0.2em] text-[#786142] uppercase block">${esc(stepLabel)}</span>
                <h4 class="font-serif font-bold text-sm sm:text-2xl text-neutral-900 leading-tight">${esc(s.t)}</h4>
                <p class="text-[11px] sm:text-sm text-neutral-600 font-light leading-relaxed">${esc(s.d)}</p>`;
              const tipHtml = `<p class="text-[11px] sm:text-xs text-neutral-500 font-light italic leading-relaxed">${esc(tipText)}</p>`;

              return `
                <div class="timeline-step grid grid-cols-12 gap-2 sm:gap-8 items-center relative" data-step="${stepNum}">
                  <div class="col-span-5 text-right rtl:text-left pe-2 sm:pe-10 space-y-1.5 sm:space-y-2">
                    ${isOdd ? contentHtml : tipHtml}
                  </div>
                  <div class="col-span-2 flex justify-center relative">
                    <div class="step-badge w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-neutral-200 text-neutral-600 font-serif font-bold text-xs sm:text-base flex items-center justify-center shadow-md z-20 border-2 sm:border-4 border-[#FAF6EE] transition-all duration-300" id="step-badge-${stepNum}" data-badge="${stepNum}">${n(stepNum)}</div>
                  </div>
                  <div class="col-span-5 ps-2 sm:ps-10 space-y-1.5 sm:space-y-2 text-left rtl:text-right">
                    ${isOdd ? tipHtml : contentHtml}
                  </div>
                </div>`;
            }).join('')}

            <!-- STEP 5: Final Milestone -->
            <div class="timeline-step grid grid-cols-12 gap-8 items-center relative" data-step="5">
              <div class="col-span-12 flex flex-col items-center justify-center text-center pt-4 sm:pt-6">
                <div id="final-check-badge" class="step-badge w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-neutral-200 text-neutral-600 font-serif font-bold text-lg sm:text-2xl flex items-center justify-center shadow-2xl z-20 border-2 sm:border-4 border-[#FAF6EE] transition-all duration-500">✓</div>
                <div class="mt-4 sm:mt-6 space-y-2 sm:space-y-2.5">
                  <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.3em] text-neutral-500 block transition-colors duration-300"
                    id="congrats-label">${esc(t('list.finalKicker'))}</span>
                  <h4 class="font-serif text-lg sm:text-3xl font-bold text-neutral-900">${esc(t('list.finalTitle'))}</h4>
                  <p class="text-[11px] sm:text-sm text-neutral-600 font-light max-w-lg mx-auto px-4 leading-relaxed">${esc(t('list.finalDesc'))}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Privacy Protection Strip (Dark Navy Luxury Card) -->
        <div class="max-w-4xl mx-auto rounded-3xl bg-[#070E1A] border border-luxury-gold/30 p-6 sm:p-8 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center gap-5 neon-card-hover group">
          <div class="w-14 h-14 rounded-2xl bg-luxury-gold/15 border border-luxury-gold/40 text-luxury-gold flex items-center justify-center text-2xl shrink-0 icon-hover-box">
            <i class="fa-solid fa-shield-halved"></i>
          </div>
          <div class="space-y-1 text-left rtl:text-right">
            <span class="block text-[9px] uppercase font-bold tracking-[0.25em] text-luxury-gold">${esc(t('list.privacyBadge') || '100% ANONYMOUS PARTICIPATION')}</span>
            <h3 class="font-serif text-xl sm:text-2xl font-bold text-white">${esc(t('list.privacyTitle'))}</h3>
            <p class="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">${esc(t('list.privacyText'))}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 4: PRIVATE CONSULTATION CTA BAND -->
    <section class="py-20 px-6 bg-white relative overflow-hidden">
      <div class="max-w-6xl mx-auto">
        <div class="rounded-[2.5rem] bg-gradient-to-r from-[#050B14] via-[#0B1528] to-[#050B14] border border-luxury-gold/35 p-8 sm:p-12 md:p-14 shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 neon-card-hover group">
          <div class="space-y-3 max-w-2xl text-left rtl:text-right">
            <span class="text-[10px] font-bold uppercase tracking-[0.25em] text-luxury-gold flex items-center gap-2">
              <i class="fa-solid fa-headset"></i>
              <span>${esc(ctaBadgeDisplay)}</span>
            </span>
            <h2 class="font-serif text-2xl sm:text-4xl font-bold text-white leading-tight">
              ${customCtaTitle && customCtaTitle !== t('list.ctaTitle')
                ? renderEmHeading(customCtaTitle, 'dark')
                : (t('list.ctaTitlePrefix') && t('list.ctaTitleAccent')
                    ? `${esc(t('list.ctaTitlePrefix'))} <span class="italic text-[#C5A880] font-serif font-normal">${esc(t('list.ctaTitleAccent'))}</span>`
                    : esc(customCtaTitle || t('list.ctaTitle')))}
            </h2>
            <p class="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">${esc(ctaTextDisplay)}</p>
          </div>
          <div class="shrink-0">
            <a href="${SITE + prefix()}contact/"
              class="inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-[#786142] hover:bg-luxury-gold text-white text-xs font-bold uppercase tracking-widest transition duration-300 shadow-xl cursor-pointer">
              <span>${esc(ctaBtnDisplay)}</span>
              <i class="fa-solid fa-arrow-right text-xs rtl-flip"></i>
            </a>
          </div>
        </div>
      </div>
    </section>`;
  }

  function sessionAccordionCard(w, idx) {
    const c = C(w), d = startOf(w), st = linkState(w);
    const live = w.event_status === 'live';
    const imgSrc = w.image || webinarImg(w.session_no);
    const titleStr = c.title || ('Session ' + w.session_no);
    const sessionLang = sessionLanguageLabel(w);
    const eyebrowDate = `${t('common.sessionN', { n: pad2(w.session_no) })} · ${dShort(d, TZ.kabul)} · ${tm(d, TZ.kabul)} ${t('tz.kabul')}`;
    const cardId = `session-scope-${w.session_no || (idx + 1)}`;

    return `
    <article class="session-scope-item session-accordion-card relative rounded-3xl overflow-hidden border border-white/10 bg-[#091222] cursor-pointer"
      id="${esc(cardId)}" data-session-no="${esc(w.session_no || (idx + 1))}" tabindex="0" aria-expanded="false" aria-label="${esc(titleStr)}">
      <div class="service-bg-img absolute inset-0 bg-cover bg-center pointer-events-none"
        style="background-image: url('${esc(imgSrc)}');"></div>
      <div class="events-accordion-scrim absolute inset-0 pointer-events-none"></div>
      <div class="relative z-10 p-6 md:p-8 flex flex-col justify-between">
        <div class="flex items-center justify-between gap-4">
          <div class="flex items-center gap-4 min-w-0">
            <div class="service-icon-box w-14 h-14 rounded-2xl bg-white/5 text-neutral-400 border border-white/10 flex items-center justify-center font-serif font-bold text-xl shrink-0 shadow-md">
              <span>${pad2(w.session_no)}</span>
            </div>
            <div class="text-left rtl:text-right min-w-0">
              <span class="block text-[9px] uppercase font-bold tracking-[0.2em] text-[#C5A880] mb-1">${esc(eyebrowDate)}</span>
              <h3 class="font-serif italic font-normal text-xl sm:text-2xl md:text-3xl text-white tracking-wide leading-tight">${esc(titleStr)}</h3>
            </div>
          </div>
          <div class="hidden sm:flex items-center gap-2 shrink-0">
            ${eventStatusPill(w, false)}
          </div>
        </div>

        <div class="service-details grid">
          <div class="overflow-hidden space-y-4 pt-4 border-t border-white/10 text-left rtl:text-right">
            <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div class="md:col-span-4">
                <div class="relative rounded-2xl overflow-hidden border border-white/15 aspect-video bg-neutral-900">
                  <img src="${esc(imgSrc)}" alt="${esc(titleStr)}" class="w-full h-full object-cover" loading="lazy" />
                  <div class="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <span class="w-10 h-10 rounded-full bg-luxury-gold text-white flex items-center justify-center text-xs shadow-lg">
                      <i class="fa-solid fa-play ms-0.5"></i>
                    </span>
                  </div>
                </div>
              </div>
              <div class="md:col-span-8 space-y-3 text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
                <p>${esc(c.excerpt || '')}</p>
                <div class="flex flex-wrap items-center gap-4 text-[11px] text-luxury-gold font-medium">
                  <span><i class="fa-regular fa-calendar-check me-1.5"></i>${esc(dShort(d, TZ.kabul))} · ${tm(d, TZ.kabul)} ${esc(t('tz.kabul'))}</span>
                  <span><i class="fa-regular fa-clock me-1.5"></i>${esc(t('common.min', { n: n(w.duration_min) }))}</span>
                  <span><i class="fa-solid fa-microphone me-1.5"></i>${esc(sessionLang)}</span>
                </div>
                <div class="pt-1 flex flex-wrap gap-3">
                  ${st === 'ready' ? `<a href="${esc(w.join_url)}" data-join target="_blank" rel="noopener"
                    class="px-5 py-2.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold uppercase tracking-wider hover:bg-emerald-500 transition-all shadow-md inline-flex items-center gap-2 cursor-pointer">
                    <i class="fa-solid fa-video text-[10px]"></i>
                    <span>${esc(live ? (t('detail.joinNow') || t('list.join')) : t('list.join'))}</span>
                  </a>` : ''}
                  ${w.registration_open && st !== 'held' ? `<a href="${pageUrl(w)}#register"
                    class="px-5 py-2.5 rounded-full bg-luxury-gold text-white text-[11px] font-bold uppercase tracking-wider hover:bg-luxury-goldhover transition-all shadow-md inline-flex items-center gap-2 cursor-pointer">
                    <span>${esc(t('detail.registerNowBtn'))}</span>
                    <i class="fa-solid fa-arrow-right text-[10px] rtl-flip"></i>
                  </a>` : ''}
                  <a href="${pageUrl(w)}"
                    class="${w.registration_open && st !== 'held' ? 'px-5 py-2.5 rounded-full bg-white/10 text-white text-[11px] font-bold uppercase tracking-wider hover:bg-white/20 transition-all inline-flex items-center gap-2 cursor-pointer' : 'px-5 py-2.5 rounded-full bg-luxury-gold text-white text-[11px] font-bold uppercase tracking-wider hover:bg-luxury-goldhover transition-all shadow-md inline-flex items-center gap-2 cursor-pointer'}">
                    <span>${esc(t('list.details'))}</span>
                    <i class="fa-solid fa-arrow-right text-[10px] rtl-flip"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>`;
  }

  function bindSessionAccordions() {
    const accWrap = $('#sessions-accordion-container');
    if (!accWrap) return;
    const cards = $$('.session-accordion-card', accWrap);
    if (!cards.length) return;

    const activateCard = (target) => {
      cards.forEach(c => {
        const active = c === target;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-expanded', active ? 'true' : 'false');
      });
    };
    const deactivateCard = (card) => {
      if (!card) return;
      card.classList.remove('is-active');
      card.setAttribute('aria-expanded', 'false');
    };
    const deactivateAll = () => cards.forEach(deactivateCard);

    if (accWrap.dataset.bound !== '1') {
      accWrap.dataset.bound = '1';
      accWrap.addEventListener('mouseleave', deactivateAll);
    }

    cards.forEach(card => {
      if (card.dataset.bound === '1') return;
      card.dataset.bound = '1';
      card.addEventListener('mouseenter', () => {
        if ((window.innerWidth || 1024) >= 768) {
          activateCard(card);
        }
      });
      card.addEventListener('mouseleave', () => {
        if ((window.innerWidth || 1024) >= 768) {
          deactivateCard(card);
        }
      });
      card.addEventListener('click', e => {
        if (e.target.closest('a, button')) return;
        const wasActive = card.classList.contains('is-active');
        if (wasActive) deactivateCard(card);
        else activateCard(card);
      });
      card.addEventListener('keydown', e => {
        if (e.target.closest('a, button')) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const wasActive = card.classList.contains('is-active');
          if (wasActive) deactivateCard(card);
          else activateCard(card);
        }
      });
    });
  }

  function bindHeroScrollButtons() {
    $$('[data-scroll-target]').forEach(btn => {
      if (btn.dataset.scrollBound === '1') return;
      btn.dataset.scrollBound = '1';
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.scrollTarget);
        if (target) {
          const offset = 80;
          const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      });
    });
  }
  function sessionRow(w) {
    const c = C(w), d = startOf(w);
    const imgSrc = w.image || webinarImg(w.session_no);
    return `<article class="session-row" tabindex="0" role="region" aria-label="${esc(c.title || ('Session ' + w.session_no))}">
      <div class="session-row-head">
        <span class="session-no">${pad2(w.session_no)}</span>
        <div class="session-head-title">
          <h3>${esc(c.title || ('Session ' + w.session_no))}</h3>
        </div>
        <div class="session-head-actions">
          ${statusBadge(w)}
          <span class="session-chevron" aria-hidden="true"><i class="fa-solid fa-chevron-down"></i></span>
        </div>
      </div>
      <div class="session-row-collapse">
        <div class="session-row-inner">
          <div class="session-divider"></div>
          <div class="session-detail-grid">
            <div class="session-detail-media">
              <div class="session-thumb-wrap">
                <img src="${imgSrc}" alt="${esc(c.title || ('Session ' + w.session_no))}" class="session-thumb" loading="lazy" />
                <span class="session-thumb-badge"><i class="fa-solid fa-play"></i></span>
              </div>
            </div>
            <div class="session-detail-info">
              <p class="session-desc">${esc(c.excerpt || '')}</p>
              <div class="session-meta">
                <span><i class="fa-regular fa-calendar-check"></i> ${esc(dShort(d, TZ.kabul))} · ${tm(d, TZ.kabul)} ${esc(t('tz.kabul'))}</span>
                <span><i class="fa-regular fa-clock"></i> ${esc(t('common.min', { n: n(w.duration_min) }))}</span>
              </div>
            </div>
            <div class="session-detail-btn">
              <a class="btn btn--bronze btn--sm caps" href="${pageUrl(w)}">
                <span>${esc(t('list.sessionCta'))}</span>
                <i class="fa-solid fa-arrow-right"></i>
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>`;
  }
  function ctaBand() {
    return `<div class="cta-band"><div><h2 class="display h-md">${esc(t('list.ctaTitle'))}</h2><p>${esc(t('list.ctaText'))}</p></div>
      <a class="btn btn--bronze" href="${SITE + prefix()}contact/">${esc(t('list.ctaBtn'))}${I.arrow}</a></div>`;
  }

  /* ---------- DETAIL PAGE ---------- */
  function viewDetail(slug) {
    const w = byslug(slug);
    if (!w) return viewNotFound();
    const c = C(w), d = startOf(w);
    const isPilotSeries = !w.series || w.series === 'dominica-pilot';
    const isFirst = isPilotSeries && Number(w.session_no) === 1;
    document.title = `${c.title || ('Session ' + w.session_no)} | ${L().nav.webinars} | Sharif Group`;
    const others = webinars().filter(x => (x.series === w.series || !x.series) && x.id !== w.id);
    const bodyParas = (Array.isArray(c.body) ? c.body : (typeof c.body === 'string' ? [c.body] : [])).filter(Boolean);
    const outcomeItems = (Array.isArray(c.outcomes) && c.outcomes.length) ? c.outcomes.filter(Boolean) : (isFirst ? (DEFAULT_OUTCOMES[lang] || DEFAULT_OUTCOMES.en) : []);
    let agendaList = (Array.isArray(c.agenda) && c.agenda.length) ? c.agenda : (t('detail.agendaItems') || []);
    if (lang === 'en' && Array.isArray(agendaList) && agendaList.some(item => /[؀-ۿ]/.test(item.topic || ''))) {
      agendaList = t('detail.agendaItems') || [];
    }
    const defaultTwoSpeakers = DEFAULT_SPEAKERS_BY_LANG[lang] || DEFAULT_SPEAKERS_BY_LANG.en;
    let speakersList = (Array.isArray(c.speakers) && c.speakers.length)
      ? c.speakers
      : localizeSpeakers(((Array.isArray(w.speakers) && w.speakers.length) ? w.speakers : defaultTwoSpeakers), lang, false);
    if (!speakersList.length) speakersList = defaultTwoSpeakers;
    const detailSeriesTag = c.series_tag || M(w.series, 'series_tag', t('list.seriesTag'));

    // Dynamic Meta, OpenGraph & Schema.org Event Injection
    try {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.content = c.excerpt || '';
      const setOG = (p, v) => {
        let el = document.querySelector(`meta[property="${p}"]`);
        if (!el) { el = document.createElement('meta'); el.setAttribute('property', p); document.head.appendChild(el); }
        el.content = v;
      };
      setOG('og:title', `${c.title || ('Session ' + w.session_no)} | Sharif Group`);
      setOG('og:description', c.excerpt || '');
      setOG('og:url', window.location.href);

      let scEl = document.getElementById('sg-event-schema');
      if (!scEl) {
        scEl = document.createElement('script');
        scEl.id = 'sg-event-schema';
        scEl.type = 'application/ld+json';
        document.head.appendChild(scEl);
      }
      scEl.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "EducationEvent",
        "name": c.title || ('Session ' + w.session_no),
        "description": c.excerpt || '',
        "startDate": w.start_utc,
        "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
        "eventStatus": "https://schema.org/EventScheduled",
        "inLanguage": lang === 'fa' ? 'fa' : (lang === 'ar' ? 'ar' : (lang === 'zh' ? 'zh' : 'en')),
        "location": {
          "@type": "VirtualLocation",
          "url": window.location.href
        },
        "organizer": {
          "@type": "Organization",
          "name": "Sharif Group Dubai",
          "url": "https://www.sharifgroup.ae/"
        },
        "performer": speakersList.map(s => ({
          "@type": "Person",
          "name": s.name || '',
          "jobTitle": s.title || s.role || '',
          "worksFor": { "@type": "Organization", "name": s.affiliation || "Sharif Group Dubai" }
        }))
      }, null, 2);
    } catch(e) {}

    return `
    <section class="hero hero--detail">
      ${heroSlideshowHTML()}
      <div class="container hero-inner">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="${SITE + prefix()}">${esc(t('detail.home'))}</a>${I.crumb}<a href="${SITE + prefix()}events/">${esc(L().nav.webinars)}</a>${I.crumb}<span aria-current="page">${esc(t('common.sessionN', { n: pad2(w.session_no) }))}</span></nav>
        <div class="hero-eyebrow-row"><span class="eyebrow caps">${I.spark} ${esc(detailSeriesTag)} · ${esc(t('common.sessionN', { n: pad2(w.session_no) }))}</span>${statusBadge(w)}</div>
        <h1 class="display h-lg">${esc(c.title || ('Session ' + w.session_no))}</h1>
        <p class="lede">${esc(c.excerpt || '')}</p>
        <div class="hero-meta">
          <span>${I.cal} <span>${esc(dLong(d, TZ.kabul))}</span></span>
          <span>${I.clock} <span>${tm(d, TZ.kabul)} ${esc(t('tz.kabul'))} · ${tm(d, TZ.dubai)} ${esc(t('tz.dubai'))}</span></span>
          <span>${I.globe} <span>${esc(t('common.lang'))}</span></span>
          <span>${I.checkCircle} <span>${esc(t('common.free'))} · ${esc(t('common.min', { n: n(w.duration_min) }))}</span></span>
        </div>
        ${w.registration_open && w.event_status !== 'ended' && w.event_status !== 'cancelled' && w.event_status !== 'postponed' ? `
        <div class="hero-actions">
          <a class="hero-reg-btn" href="#register">
            <span>${esc(t('detail.registerNowBtn'))}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>
          </a>
          <button class="btn btn--ghost-light hero-cal-btn" type="button" data-ics="${w.id}">
            ${I.cal}
            <span>${esc(t('detail.addCal'))}</span>
          </button>
        </div>` : ''}
      </div>
    </section>
    <div class="container"><div class="detail">
      <div class="d-join">${joinCard(w)}</div>
      <div class="d-form" id="register">${formCard(w)}</div>
      <div class="d-main">
        <section class="block"><h2 class="block-title"><span class="bt-icon"><i class="fa-solid fa-circle-info"></i></span><span>${esc(t('detail.about'))}</span></h2><div class="prose card card--prose">${bodyParas.length ? bodyParas.map(p => `<p>${esc(p)}</p>`).join('') : `<p>${esc(c.excerpt || '')}</p>`}</div></section>
        ${(() => {
          const finalOutcomes = outcomeItems.length ? outcomeItems : (isPilotSeries ? (DEFAULT_OUTCOMES[lang] || DEFAULT_OUTCOMES.en) : []);
          return finalOutcomes.length ? `<section class="block"><h2 class="block-title"><span class="bt-icon"><i class="fa-solid fa-graduation-cap"></i></span><span>${esc(t('detail.learn'))}</span></h2><ul class="learn">${finalOutcomes.map(o => `<li><div class="learn-ico"><i class="fa-solid fa-check"></i></div><span>${esc(o)}</span></li>`).join('')}</ul></section>` : '';
        })()}
        <section class="block"><h2 class="block-title"><span class="bt-icon"><i class="fa-solid fa-list-check"></i></span><span>${esc(t('detail.agenda'))}</span></h2><ol class="agenda">${agendaList.map(a => `<li><span class="ag-time">${esc(a.time || a.t || '')}</span><span class="ag-label">${esc(a.topic || a.l || '')}</span></li>`).join('')}</ol></section>
        <section class="block"><h2 class="block-title"><span class="bt-icon"><i class="fa-solid fa-users"></i></span><span>${esc(t('detail.speakers'))}</span></h2><div class="speakers">
          ${speakersList.map(sp => {
            if (Array.isArray(sp)) {
              const [k] = sp;
              if (k === 'host') return '';
              return `<div class="speaker"><div class="avatar"><i class="fa-solid fa-user-tie"></i></div><div><h4>${esc(t('detail.' + k + 'Name'))}</h4><p class="speaker-role">${esc(t('detail.' + k + 'Role'))}</p><p class="speaker-affil" style="font-size:12.5px;color:var(--muted);margin-top:2px">Sharif Group Dubai</p></div></div>`;
            }
            const speakerName = sp.name || t('detail.expertName');
            const speakerRole = sp.title || sp.role || (sp.name ? '' : t('detail.expertRole'));
            const speakerAffil = sp.affiliation || (sp.name ? '' : 'Sharif Group Dubai');
            const speakerNote = (sp.name) ? '' : (sp.note || t('detail.tbd'));
            return `<div class="speaker"><div class="avatar"><i class="fa-solid fa-user-tie"></i></div><div><h4>${esc(speakerName)}</h4>${speakerRole ? `<p class="speaker-role">${esc(speakerRole)}</p>` : ''}${speakerAffil ? `<p class="speaker-affil" style="font-size:12.5px;color:var(--muted);margin-top:2px">${esc(speakerAffil)}</p>` : ''}${speakerNote ? `<span class="tbd">${esc(speakerNote)}</span>` : ''}</div></div>`;
          }).join('')}
        </div></section>
        <section class="block"><h2 class="block-title"><span class="bt-icon"><i class="fa-solid fa-shield-halved"></i></span><span>${esc(t('detail.privacy'))}</span></h2><div class="privacy-strip"><div class="privacy-strip-ico"><i class="fa-solid fa-shield-halved"></i></div><div style="flex:1"><h3 style="margin-bottom:8px">${esc(t('detail.privacy'))}</h3><ul class="privacy-list">${t('detail.privacyItems').map(p => `<li><i class="fa-solid fa-check"></i><span>${esc(p)}</span></li>`).join('')}</ul></div></div></section>
        <section class="block faq"><h2 class="block-title"><span class="bt-icon"><i class="fa-solid fa-circle-question"></i></span><span>${esc(t('detail.faq'))}</span></h2>${t('detail.faqs').map((f, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(f.q)}<i class="fa-solid fa-plus faq-toggle-ico"></i></summary><p>${esc(f.a)}</p></details>`).join('')}</section>
        ${others.length ? `<section class="block"><h2 class="block-title"><span class="bt-icon"><i class="fa-solid fa-layer-group"></i></span><span>${esc(t('detail.other'))}</span></h2><div class="section--navy other-sessions-box" style="border-radius:24px;padding:12px 18px 22px">${others.map(sessionRow).join('')}</div></section>` : ''}
      </div>
    </div></div>
    <section class="section section--cream section--tight"><div class="container">${ctaBand()}</div></section>`;
  }
  function joinCard(w) {
    const st = linkState(w), live = w.event_status === 'live', held = st === 'held', inactive = held || st === 'cancelled' || st === 'postponed';
    return `<div class="card card--dark join-card-luxury">
      <div class="join-head">${statusBadge(w)}${w.join_visibility === 'public' && !inactive ? `<span class="badge badge--gold"><i class="fa-solid fa-link" style="font-size:11px"></i>${esc(t('status.publicLink'))}</span>` : ''}</div>
      ${inactive ? '' : `<h3 class="join-card-title">${esc(t('detail.joinTitle'))}</h3>`}
      ${inactive ? '' : `<p class="sub">${esc(w.join_visibility === 'public' ? t('detail.joinPublic') : t('form.subPrivate'))}</p>`}
      <div style="margin-bottom:18px">${dateLine(w)}</div>
      ${live || inactive ? '' : `<div style="margin-bottom:18px">${countdownHTML(w)}</div>`}
      ${inactive ? '' : `<div style="margin-bottom:20px">${tzHTML(w)}</div>`}
      ${joinAction(w)}
      ${w.registration_open && !inactive ? `<a class="join-reg-btn" href="#register">
        <i class="fa-solid fa-pen-to-square"></i>
        <span>${esc(t('detail.registerNowBtn'))}</span>
        <i class="fa-solid fa-arrow-down" style="font-size:12px;"></i>
      </a>` : ''}
      ${inactive ? `<a class="btn btn--bronze btn--block" style="margin-top:16px" href="${SITE + prefix()}contact/"><span>${esc(t('detail.consultBtn'))}</span><i class="fa-solid fa-arrow-right"></i></a>` : `<div class="mini-links">
        ${st === 'ready' ? `<button class="btn btn--ghost-light btn--sm" type="button" data-copy="${esc(w.join_url)}"><i class="fa-regular fa-copy"></i><span>${esc(t('common.copy'))}</span></button>` : ''}
        <button class="btn btn--ghost-light btn--sm" type="button" data-ics="${w.id}"><i class="fa-regular fa-calendar-plus"></i><span>${esc(t('detail.addCal'))}</span></button>
        <a class="btn btn--ghost-light btn--sm" href="${waShare(w)}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i><span>${esc(t('detail.shareWa'))}</span></a>
      </div>`}
      ${w.registration_open && st !== 'locked' && !inactive ? `<p class="note"><i class="fa-brands fa-whatsapp text-emerald-400"></i><a href="#register" style="text-decoration:underline;text-underline-offset:3px">${esc(t('list.remind'))}</a></p>` : ''}
    </div>`;
  }
  function formCard(w) {
    const pub = w.join_visibility === 'public';
    if (w.event_status === 'ended' || w.event_status === 'cancelled' || w.event_status === 'postponed') return '';
    if (w.reg_status === 'closed') {
      return `<div class="card card--form">
        <div class="form-header-badge"><span class="badge badge--live" style="background:rgba(239,68,68,0.12);color:#dc2626;border-color:rgba(239,68,68,0.25)"><i class="fa-solid fa-lock"></i> ${esc(t('status.regClosed'))}</span></div>
        <h3 class="form-card-title">${esc(t('form.title'))}</h3>
        <div class="closed-msg" style="border-color:rgba(239,68,68,0.3);background:rgba(239,68,68,0.06);color:#dc2626"><i class="fa-regular fa-circle-xmark" style="margin-inline-end:8px"></i>${esc(t('form.closed'))}</div>
      </div>`;
    }
    if (w.reg_status === 'soon' || !w.registration_open) {
      const msg = (w.event_status === 'upcoming' && Number(w.session_no) > 1) ? t('detail.notOpen', { n: n(w.session_no - 1) }) : (w.event_status === 'upcoming' ? t('status.soon') : t('form.closed'));
      return `<div class="card card--form">
        <div class="form-header-badge"><span class="badge badge--gold"><i class="fa-regular fa-clock"></i> ${esc(t('status.soon'))}</span></div>
        <h3 class="form-card-title">${esc(t('form.title'))}</h3>
        <div class="closed-msg"><i class="fa-regular fa-clock" style="margin-inline-end:8px"></i>${esc(msg)}</div>
      </div>`;
    }
    const F = k => esc(t('form.' + k));
    const dial = DIAL.map(([c, k]) => `<option value="${c}">${c} ${k}</option>`).join('');
    const ctry = Object.entries(t('form.countries')).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
    return `<div class="card card--form">
      <div class="form-header-badge">
        <span class="badge badge--bronze"><i class="fa-solid fa-pen-to-square"></i> ${esc(t('status.regOpen'))}</span>
        <span class="badge badge--gold"><i class="fa-solid fa-circle-check"></i> 100% ${esc(t('common.free'))}</span>
      </div>
      <h3 class="form-card-title">${F('title')}</h3><p class="sub">${esc(pub ? t('form.subPublic') : t('form.subPrivate'))}</p>
      <form class="form" id="regForm" novalidate data-id="${w.id}">
        <div class="form-alert" role="alert" id="formAlert">${F('alert')}</div>
        <div class="field"><label for="f-name">${F('name')}<span class="req">*</span></label>
          <input class="input" id="f-name" name="fullName" autocomplete="nickname" maxlength="60" aria-describedby="h-name e-name"><span class="hint" id="h-name">${F('nameHint')}</span><span class="err" id="e-name">${F('errName')}</span></div>
        <div class="field"><label for="f-phone">${F('wa')}<span class="req">*</span></label>
          <div class="phone"><select class="select" id="f-dial" name="dialCode" aria-label="Country code">${dial}</select>
          <input class="input" id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="7X XXX XXXX" aria-describedby="h-phone e-phone"></div>
          <span class="hint" id="h-phone">${F('waHint')}</span><span class="err" id="e-phone">${F('errPhone')}</span></div>
        <div class="field"><label for="f-email">${F('email')}<span class="opt">(${F('optional')})</span></label>
          <input class="input" id="f-email" name="email" type="email" inputmode="email" autocomplete="email" dir="ltr" aria-describedby="e-email"><span class="err" id="e-email">${F('errEmail')}</span></div>
        <div class="field"><label for="f-country">${F('country')}<span class="req">*</span></label>
          <select class="select" id="f-country" name="residence_country" aria-describedby="e-country"><option value="">${F('choose')}</option>${ctry}</select><span class="err" id="e-country">${F('errCountry')}</span></div>
        <div class="field"><label for="f-q">${F('question')}<span class="opt">(${F('optional')})</span></label>
          <textarea class="textarea" id="f-q" name="question" maxlength="500" aria-describedby="h-q e-q"></textarea><span class="hint" id="h-q">${F('questionHint')}</span><span class="counter" id="qCount">${n(0)} / ${n(500)}</span><span class="err" id="e-q">${F('errQuestion')}</span></div>
        <label class="check"><input type="checkbox" name="newsletter_optin" value="yes"><span>${F('newsletter')}</span></label>
        <div class="hp" aria-hidden="true"><label>Company<input name="company" tabindex="-1" autocomplete="off"></label></div>
        <button class="btn btn--bronze btn--block btn--submit" type="submit">
          <span>${F('submit')}</span>
          <i class="fa-solid fa-arrow-right btn-arrow-ico"></i>
        </button>
        <p class="consent-note"><i class="fa-solid fa-shield-halved"></i><span>${F('privacy')}</span></p>
      </form></div>`;
  }

  /* ---------- registration logic ---------- */
  let lastRegisteredName = '';
  const toLatin = s => String(s || '').replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
  const normPhone = s => toLatin(s).replace(/[^\d]/g, '').replace(/^0+/, '');
  function bindForm() {
    const form = $('#regForm');
    document.querySelectorAll('a[href="#register"]').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        const target = $('#register') || form;
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setTimeout(() => {
            const input = $('#f-name', target);
            if (input) input.focus();
          }, 450);
        }
      });
    });
    if (!form) return;
    const q = $('#f-q', form);
    q.addEventListener('input', () => { $('#qCount').textContent = `${n(q.value.length)} / ${n(500)}`; });
    const dialSel = $('#f-dial', form);
    const ph = { '+93': '7X XXX XXXX', '+971': '5X XXX XXXX', '+90': '5XX XXX XXXX', '+98': '9XX XXX XXXX' };
    dialSel.addEventListener('change', () => { $('#f-phone', form).placeholder = ph[dialSel.value] || ''; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(form);
      if (fd.get('company')) return; // honeypot
      const name = String(fd.get('fullName') || '').trim();
      const dial = String(fd.get('dialCode'));
      const rawPhoneVal = fd.get('phone');
      const parsedPhone = (typeof window.parsePhoneNumber === 'function')
        ? window.parsePhoneNumber(rawPhoneVal, dial)
        : { valid: /^\d{6,13}$/.test(normPhone(rawPhoneVal)), dialCode: dial, nationalNumber: normPhone(rawPhoneVal), e164: dial + normPhone(rawPhoneVal), formatted: `${dial} ${normPhone(rawPhoneVal)}` };

      const local = parsedPhone.nationalNumber;
      const finalDial = parsedPhone.dialCode;
      const e164 = parsedPhone.e164;
      const formattedPhone = parsedPhone.formatted;
      const email = toLatin(String(fd.get('email') || '').trim());
      const country = String(fd.get('residence_country') || '');
      const question = String(fd.get('question') || '').trim();
      const checks = { name: name.length >= 2, phone: parsedPhone.valid, email: !email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), country: !!country, q: question.length <= 500 };
      const map = { name: 'f-name', phone: 'f-phone', email: 'f-email', country: 'f-country', q: 'f-q' };
      let first = null;
      Object.entries(checks).forEach(([k, ok]) => {
        const el = $('#' + map[k]); const field = el.closest('.field');
        field.classList.toggle('has-err', !ok); el.setAttribute('aria-invalid', String(!ok));
        if (!ok && !first) first = el;
      });
      $('#formAlert').classList.toggle('show', !!first);
      if (first) { first.focus(); return; }
      if (fd.get('company')) {
        console.warn('Honeypot hit');
        return;
      }
      const w = webinars().find(x => x.id === form.dataset.id);
      const regs = store.get(K.regs, []);
      const dup = regs.find(r => r.webinar_id === w.id && r.whatsapp_e164 === e164);
      const params = new URLSearchParams(location.search);
      const allowedSrc = ['website', 'instagram', 'facebook', 'telegram', 'whatsapp', 'email', 'test'];
      const src = params.get('utm_source');
      const btn = $('button[type="submit"]', form);
      const origBtnText = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.textContent = t('form.sending') || 'Sending...';
      }

      const siteLangNames = { en: 'English', ar: 'Arabic', fa: 'Persian', zh: 'Chinese' };
      const regId = (dup && dup.registration_id) ? dup.registration_id : ('REG-' + w.id + '-' + Date.now().toString(36).toUpperCase().slice(-6));
      const rec = {
        form_id: 'webinar-registration',
        registration_id: regId,
        webinar_id: w.id,
        webinar_slug: w.slug,
        webinar_title: (w.en && w.en.title) || w.title || '',
        webinar_start_utc: w.start_utc,
        start_utc: w.start_utc,
        duration_min: w.duration_min || 65,
        fullName: name,
        dialCode: finalDial,
        phone: formattedPhone || `${finalDial} ${local}`,
        whatsapp_e164: e164,
        email: email,
        residence_country: country,
        country: country,
        question: question,
        newsletter_optin: fd.get('newsletter_optin') === 'yes' ? 'yes' : 'no',
        utm_source: allowedSrc.includes(src) ? src : (src ? 'unknown' : 'website'),
        utm_campaign: params.get('utm_campaign') || w.utm_campaign,
        lang: lang,
        site_language: siteLangNames[lang] || 'English',
        registered_at_utc: new Date().toISOString(),
        source: pageUrl(w),
        page: `/${prefix()}events/${w.slug}/`,
        page_path: window.location.pathname
      };

      (async () => {
        let confirmed = DEMO ? true : false;
        let crmAcknowledged = false;

        // 1. Primary Direct Server Email Dispatcher (SPF/DKIM authenticated from @sharifgroup.ae)
        // T40: Do not claim crm_synced before acknowledgement; let server own authoritative delivery
        if (window.location.protocol !== 'file:') {
          try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 10000);
            const sRes = await fetch('/api/event-register.php', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(rec),
              signal: controller.signal
            });
            clearTimeout(timer);
            if (sRes.ok) {
              const resJson = await sRes.json().catch(() => null);
              if (resJson && resJson.status === 'success') {
                confirmed = true;
                if (resJson.crm_synced) {
                  crmAcknowledged = true;
                }
              }
            }
          } catch (err) {
            console.warn('Server registration notice:', err);
          }
        }

        // 2. Central CRM Sheet Sync (Google Apps Script) fallback
        // T40: Decoupled fallback triggered only if server failed or server reported CRM unacknowledged
        if ((!confirmed || !crmAcknowledged) && CRM_WEBHOOK_URL) {
          try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 10000);
            const cRes = await fetch(CRM_WEBHOOK_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: JSON.stringify({ ...rec, delivery_mode: 'client_fallback' }),
              signal: controller.signal
            });
            clearTimeout(timer);
            if (cRes.ok) {
              const resJson = await cRes.json().catch(() => null);
              if (resJson && (resJson.status === 'success' || resJson.status === 'ignored_duplicate')) {
                confirmed = true;
                crmAcknowledged = true;
              }
            }
          } catch (err) {
            console.warn('CRM sync notice:', err);
          }
        }

        if (confirmed || DEMO) {
          lastRegisteredName = name;
          // T32: Store sanitized reference without raw PII, with 48h TTL
          const safeRegRecord = {
            registration_id: rec.registration_id,
            webinar_id: w.id,
            whatsapp_e164: e164,
            registered_at_utc: rec.registered_at_utc,
            expires_at: Date.now() + (48 * 3600 * 1000)
          };
          if (dup) {
            const idx = regs.findIndex(r => r.webinar_id === w.id && r.whatsapp_e164 === e164);
            if (idx !== -1) regs[idx] = safeRegRecord;
          } else {
            regs.push(safeRegRecord);
          }
          store.set(K.regs, regs);
          store.set(K.last, { id: rec.registration_id, dup: !!dup, expires_at: Date.now() + (48 * 3600 * 1000) });

          const thanksUrl = `${SITE}${prefix()}events/${w.slug}/thanks/` + (DEMO ? '?demo=1' : '');
          if (window.location.protocol === 'file:') {
            location.hash = `#/events/${w.slug}/thanks`;
          } else {
            try {
              history.pushState({ page: 'thanks', slug: w.slug }, '', thanksUrl);
              route();
            } catch (_) {
              window.location.href = thanksUrl;
            }
          }
        } else {
          // B1 requirement: do not navigate to thanks if save fails, keep input fields, show error
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = origBtnText;
          }
          const formAlert = $('#formAlert');
          if (formAlert) {
            formAlert.textContent = t('form.saveError') || 'Registration could not be confirmed. Please check your connection and retry, or contact us directly on WhatsApp or contact@sharifgroup.ae. Your details have been preserved.';
            formAlert.classList.add('show');
            formAlert.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } else {
            alert('Registration could not be confirmed. Please check your connection and retry, or contact us directly on WhatsApp or contact@sharifgroup.ae. Your details have been preserved.');
          }
        }
      })();
    });
  }

  /* ---------- THANKS PAGE ---------- */
  function viewThanks(slug) {
    const w = byslug(slug); if (!w) return viewNotFound();
    const last = store.get(K.last, null);
    const rec = last && store.get(K.regs, []).find(r => r.registration_id === last.id && r.webinar_id === w.id);
    const c = C(w), d = startOf(w);
    document.title = `${t('thanks.title')} | Sharif Group`;
    const name = lastRegisteredName || (rec && rec.fullName) || '';
    const greetingText = (() => {
      if (last && last.dup) return t('thanks.already');
      if (name) return t('thanks.text', { name });
      return String(t('thanks.text', { name: '__EMPTY__' }) || '')
        .replace(/__EMPTY__\s*عزیز[،,]?\s*/u, '')
        .replace(/[,،]?\s*__EMPTY__/u, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
    })();
    return `<div class="container"><div class="thanks">
      <div class="thanks-icon">${I.check}</div>
      <span class="eyebrow eyebrow--bronze caps">${esc(t('thanks.eyebrow'))}</span>
      <h1 class="display h-lg on-light" style="margin:10px 0 12px">${esc(t('thanks.title'))}</h1>
      <p class="lede" style="color:var(--text)">${esc(greetingText)}</p>
      ${rec ? `<p style="font-size:13px;color:var(--muted)">${esc(t('thanks.ref'))}: <span class="ref">${esc(rec.registration_id)}</span></p>` : ''}
      <div class="summary-card">
        <div class="summary-top"><span class="eyebrow caps">${esc(t('common.sessionN', { n: pad2(w.session_no) }))} · ${esc(t('common.lang'))}</span><h2>${esc(c.title)}</h2>
          <div style="margin-top:16px">${dateLine(w)}</div><div style="margin-top:14px">${tzHTML(w)}</div></div>
        <div class="summary-body">
          <div class="join-light">${joinAction(w, true)}</div>
          <div class="btn-row"><button class="btn btn--ghost" type="button" data-ics="${w.id}">${I.cal}${esc(t('detail.addCal'))}</button><a class="btn btn--ghost" href="${waShare(w)}" target="_blank" rel="noopener">${I.wa}${esc(t('detail.shareWa'))}</a></div>
          <div><h3 style="margin:6px 0 16px;font-size:16px">${esc(t('thanks.next'))}</h3>
            <ol class="timeline">${t('thanks.steps').map((s, i) => `<li class="${i === 0 ? 'done' : ''}"><strong>${esc(s.t)}</strong><span>${esc(s.d)}</span></li>`).join('')}</ol></div>
        </div>
      </div>
      <div class="btn-row" style="margin-top:28px"><a class="btn btn--dark" href="${SITE + prefix()}events/">${esc(t('thanks.back'))}</a><a class="btn btn--ghost" href="${SITE + prefix()}contact/">${esc(L().nav.bookConsultation)}</a></div>
    </div></div>`;
  }

  /* ---------- ADMIN PREVIEW ---------- */
  let adminTab = 'content', adminPick = 'WEB01';
  function viewAdmin() {
    const A = k => esc(t('admin.' + k));
    document.title = `${t('admin.title')} | Sharif Group`;
    const all = webinars(); const w = all.find(x => x.id === adminPick) || all[0];
    const regs = store.get(K.regs, []);
    const kabulLocal = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ.kabul, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(startOf(w)).replace(' ', 'T');
    const opt = (v, cur, label) => `<option value="${v}"${v === cur ? ' selected' : ''}>${esc(label)}</option>`;
    const content = `
      <div class="fieldset" style="margin-bottom:18px"><div class="field" style="max-width:420px"><label for="a-pick">${A('pick')}</label>
        <select class="select" id="a-pick">${all.map(x => opt(x.id, w.id, `${x.id} · ${C(x).title}`)).join('')}</select></div></div>
      <form id="adminForm" data-id="${w.id}">
        <fieldset class="fieldset"><legend>${esc(C(w).title)}</legend><div class="admin-grid">
          <div class="field"><label for="a-status">${A('status')}</label><select class="select" id="a-status" name="event_status">${['upcoming', 'live', 'ended', 'postponed', 'cancelled'].map(s => opt(s, w.event_status, t('status.' + s))).join('')}</select></div>
          <div class="field"><label for="a-start">${A('start')}</label><input class="input" id="a-start" name="start" type="datetime-local" value="${kabulLocal}" dir="ltr"></div>
          <div class="field"><label for="a-vis">${A('vis')}</label><select class="select" id="a-vis" name="join_visibility">${opt('public', w.join_visibility, t('demo.public'))}${opt('registrants', w.join_visibility, t('demo.registrants'))}</select></div>
          <div class="field"><label for="a-cap">${A('cap')}</label><input class="input" id="a-cap" name="capacity" type="number" min="1" value="${w.capacity}" dir="ltr"></div>
          <div class="field full"><label for="a-url">${A('url')}</label><input class="input" id="a-url" name="join_url" value="${esc(w.join_url)}" dir="ltr" placeholder="https://…"></div>
          <div class="field" style="align-content:end"><label class="check"><input type="checkbox" name="registration_open"${w.registration_open ? ' checked' : ''}><span>${A('regOpen')}</span></label><label class="check"><input type="checkbox" name="date_confirmed"${w.date_confirmed ? ' checked' : ''}><span>${A('confirmed')}</span></label></div>
          <div class="field full"><label for="a-tfa">${A('titleFa')}</label><input class="input" id="a-tfa" name="title_fa" dir="rtl" value="${esc(w.fa.title)}"></div>
          <div class="field full"><label for="a-ten">${A('titleEn')}</label><input class="input" id="a-ten" name="title_en" dir="ltr" value="${esc(w.en.title)}"></div>
        </div></fieldset>
        <div class="btn-row"><button class="btn btn--bronze" type="submit">${A('save')}</button><a class="btn btn--ghost" href="${pageUrl(w)}">${esc(t('list.details'))}${I.arrow}</a></div>
      </form>`;
    const kp = [[regs.length, 'kRegs'], [regs.filter(r => r.residence_country === 'AF').length, 'kAF'], [regs.filter(r => r.newsletter_optin === 'yes').length, 'kNews'], [regs.filter(r => r.question).length, 'kQ']];
    const cols = t('admin.cols');
    const table = `<div class="kpis">${kp.map(([v, k]) => `<div class="kpi"><b>${n(v)}</b><span>${A(k)}</span></div>`).join('')}</div>
      <div class="toolbar"><span style="font-size:13px;color:var(--muted)">CSV · UTF-8 BOM · Excel</span><button class="btn btn--dark btn--sm" type="button" id="csvBtn"${regs.length ? '' : ' disabled'}>${I.download}${A('export')}</button></div>
      ${regs.length ? `<div class="table-wrap"><table class="tbl"><thead><tr>${['id', 'at', 'name', 'wa', 'email', 'country', 'q', 'news', 'src', 'lang'].map(k => `<th>${esc(cols[k])}</th>`).join('')}</tr></thead><tbody>
        ${regs.slice().reverse().map(r => `<tr><td><span class="ref">${esc(r.registration_id)}</span></td><td dir="ltr">${esc(r.registered_at_utc.replace('T', ' ').slice(0, 16))}</td><td>${esc(r.fullName)}</td><td dir="ltr">${esc(r.phone)}</td><td dir="ltr">${esc(r.email)}</td><td>${esc(r.residence_country)}</td><td style="white-space:normal;min-width:200px">${esc(r.question)}</td><td>${esc(r.newsletter_optin)}</td><td>${esc(r.utm_source)}</td><td>${esc(r.lang)}</td></tr>`).join('')}
      </tbody></table></div>` : `<div class="empty">${I.user}<p>${A('none')}</p></div>`}`;
    return `<div class="container admin-wrap">
      <span class="eyebrow eyebrow--bronze caps">${I.sliders}CMS · sgcms_webinars</span>
      <h1 class="display h-lg on-light" style="margin:10px 0 8px">${A('title')}</h1><p class="lede" style="margin-bottom:20px">${A('intro')}</p>
      <div class="warn">${A('warn')}</div>
      <div class="tabs" role="tablist"><button role="tab" type="button" data-tab="content" aria-selected="${adminTab === 'content'}">${A('tabContent')}</button><button role="tab" type="button" data-tab="regs" aria-selected="${adminTab === 'regs'}">${A('tabRegs')} (${n(regs.length)})</button></div>
      <div role="tabpanel">${adminTab === 'content' ? content : table}</div>
    </div>`;
  }
  function bindAdmin() {
    $$('[data-tab]').forEach(b => b.addEventListener('click', () => { adminTab = b.dataset.tab; render(); }));
    const pick = $('#a-pick'); if (pick) pick.addEventListener('change', () => { adminPick = pick.value; render(); });
    const f = $('#adminForm');
    if (f) f.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(f), id = f.dataset.id, edits = store.get(K.edits, {});
      const start = String(fd.get('start'));
      let startUtc;
      if (/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(start)) startUtc = new Date(Date.parse(start + ':00Z') - 4.5 * 3600000).toISOString().replace('.000', '');
      edits[id] = Object.assign({}, edits[id], {
        event_status: fd.get('event_status'), join_visibility: fd.get('join_visibility'), join_url: String(fd.get('join_url')).trim(),
        capacity: +fd.get('capacity') || 100,
        registration_open: fd.get('registration_open') === 'on', date_confirmed: fd.get('date_confirmed') === 'on',
        title_fa: String(fd.get('title_fa')).trim(), title_en: String(fd.get('title_en')).trim()
      }, startUtc ? { start_utc: startUtc } : {});
      store.set(K.edits, edits);
      if (id === 'WEB01') { demo.status = edits[id].event_status === 'live' || edits[id].event_status === 'ended' ? edits[id].event_status : 'upcoming'; demo.visibility = edits[id].join_visibility; demo.link = edits[id].join_url ? 'set' : 'soon'; store.set(K.demo, demo); }
      toast(t('admin.saved')); renderShell(); render();
    });
    const csv = $('#csvBtn'); if (csv) csv.addEventListener('click', exportCSV);
  }
  function exportCSV() {
    const regs = store.get(K.regs, []);
    const cols = ['registration_id', 'webinar_id', 'registered_at_utc', 'fullName', 'phone', 'whatsapp_e164', 'email', 'residence_country', 'question', 'newsletter_optin', 'utm_source', 'utm_campaign', 'lang', 'page'];
    const cell = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const body = [cols.join(','), ...regs.map(r => cols.map(c => cell(r[c])).join(','))].join('\r\n');
    download('\ufeff' + body, 'sharif-webinar-registrations.csv', 'text/csv;charset=utf-8');
  }

  /* ---------- INTEGRATION PREVIEW ---------- */
  function viewIntegration() {
    const f = featured(), c = C(f), d = startOf(f);
    const T = k => esc(t('int.' + k));
    document.title = `${t('int.title')} | Sharif Group`;
    const rows = t('int.urlRows');
    const urls = [['/webinars/', '/fa/webinars/  /ar/webinars/  /zh/webinars/'], ['/webinars/{slug}/', '/fa/webinars/{slug}/'], ['/webinars/{slug}/thanks/', '/fa/webinars/{slug}/thanks/']];
    return `<div class="container admin-wrap">
      <span class="eyebrow eyebrow--bronze caps">${I.link}sharifgroup.ae</span>
      <h1 class="display h-lg on-light" style="margin:10px 0 8px">${T('title')}</h1><p class="lede" style="margin-bottom:34px">${T('intro')}</p>
      <div class="int-block"><span class="int-label">${T('nav')}</span><div class="frame"><header class="site-header" style="position:relative">${headerHTML(true)}</header></div></div>
      <div class="int-block"><span class="int-label">${T('home')}</span><div class="frame frame--pad" style="background:var(--sand)">
        <a class="home-banner" href="${pageUrl(f)}"><span class="hb-l">${I.video}<span><b>${esc(t('int.homeT', { title: c.title }))}</b><small>${esc(t('int.homeD', { date: dShort(d, TZ.kabul), time: tm(d, TZ.kabul) }))} · ${esc(t('common.lang'))} · ${esc(t('common.free'))}</small></span></span><span class="btn btn--bronze btn--sm caps">${T('homeBtn')}${I.arrow}</span></a></div></div>
      <div class="int-block"><span class="int-label">${T('blog')}</span><div class="frame frame--pad">
        <div class="blog-end"><div class="be-date"><b>${esc(dayNum(d, TZ.kabul))}</b><span>${esc(monthName(d, TZ.kabul))} · ${tm(d, TZ.kabul)}</span></div>
          <div><span class="eyebrow eyebrow--bronze caps">${I.spark}${T('blogEyebrow')} · ${esc(t('common.free'))}</span><h4>${esc(c.title)}</h4><p>${esc(c.excerpt)}</p><a class="btn btn--bronze btn--sm caps" href="${pageUrl(f)}">${esc(t('list.details'))}${I.arrow}</a></div></div></div></div>
      <div class="int-block"><span class="int-label">${T('urls')}</span><div class="frame"><table class="urlmap"><thead><tr>${t('int.urlCols').map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((r, i) => `<tr><td>${esc(r)}</td><td><code>${urls[i][0]}</code></td><td><code>${urls[i][1]}</code></td></tr>`).join('')}</tbody></table></div></div>
    </div>`;
  }

  function viewNotFound() { return `<div class="container thanks"><h1 class="display h-md on-light">404</h1><p><a class="btn btn--dark" href="${SITE + prefix()}events/">${esc(t('thanks.back'))}</a></p></div>`; }

  /* ---------- demo panel ---------- */
  function renderDemoPanel() {
    if (!DEMO) {
      if ($('#demoFab')) $('#demoFab').style.display = 'none';
      if ($('#demoPanel')) $('#demoPanel').style.display = 'none';
      return;
    }
    if ($('#demoFab')) $('#demoFab').style.display = 'inline-flex';
    const D = k => esc(t('demo.' + k));
    const seg = (key, vals) => `<div class="seg">${vals.map(([v, l]) => `<button type="button" data-demo="${key}" data-v="${v}" aria-pressed="${demo[key] === v}">${esc(l)}</button>`).join('')}</div>`;
    const w1 = BASE[0].slug;
    $('#demoFab').innerHTML = `${I.sliders}<span class="fab-l">${D('fab')}</span>`; $('#demoFab').setAttribute('aria-label', t('demo.fab'));
    $('#demoPanel').innerHTML = `<h3>${D('title')}</h3><p>${D('intro')}</p>
      <div class="grp"><span>${D('state')}</span>${seg('status', [['upcoming', t('status.upcoming')], ['live', t('status.live')], ['ended', t('status.ended')]])}</div>
      <div class="grp"><span>${D('linkState')}</span>${seg('link', [['soon', t('demo.linkSoon')], ['set', t('demo.linkSet')]])}</div>
      <div class="grp"><span>${D('visibility')}</span>${seg('visibility', [['public', t('demo.public')], ['registrants', t('demo.registrants')]])}</div>
      <div class="grp"><span>${D('pages')}</span>
        <a class="lnk" href="${SITE + prefix()}events/">${D('list')}</a><a class="lnk" href="${pageUrl(BASE[0])}">${D('detail')}</a><a class="lnk" href="${pageUrl(BASE[0])}thanks/">${D('thanks')}</a><a class="lnk" href="#/admin">${D('admin')}</a><a class="lnk" href="#/integration">${D('integration')}</a></div>
      <button class="btn btn--ghost btn--sm" type="button" id="demoReset">${D('reset')}</button>`;
    $$('[data-demo]').forEach(b => b.addEventListener('click', () => {
      demo[b.dataset.demo] = b.dataset.v; store.set(K.demo, demo);
      const edits = store.get(K.edits, {}); if (edits.WEB01) { delete edits.WEB01.event_status; delete edits.WEB01.join_visibility; delete edits.WEB01.join_url; store.set(K.edits, edits); }
      renderShell(); render(); $('#demoPanel').classList.add('open');
    }));
    $('#demoReset').addEventListener('click', () => { [K.demo, K.edits, K.regs, K.last].forEach(store.del); demo = Object.assign({}, demoDefaults); toast(t('demo.resetDone')); renderShell(); render(); });
  }

  /* ---------- global behaviours ---------- */
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2600); }
  function download(text, name, type) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function ics(w) {
    const c = C(w), s = startOf(w), e = new Date(s.getTime() + w.duration_min * 60000);
    const f = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const escI = v => String(v).replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
    const pub = linkState(w) === 'ready';
    const fullUrl = canonicalUrl(w);
    const desc = `${c.excerpt}\n\n${pub ? w.join_url + '\n' : ''}${fullUrl}`;
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sharif Group//Webinars//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
      `UID:${w.id}-${w.start_utc}@sharifgroup.ae`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(s)}`, `DTEND:${f(e)}`,
      `SUMMARY:${escI(c.title)}`, `DESCRIPTION:${escI(desc)}`, `LOCATION:${escI(pub ? w.join_url : 'Online')}`, `URL:${fullUrl}`,
      'BEGIN:VALARM', 'TRIGGER:-PT60M', 'ACTION:DISPLAY', 'DESCRIPTION:Reminder', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
    download(lines.join('\r\n'), `sharif-webinar-${w.id}.ics`, 'text/calendar;charset=utf-8');
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('.lang')) $$('.lang.open').forEach(b => { b.classList.remove('open'); $('.lang-btn', b).setAttribute('aria-expanded', 'false'); });
    const anchor = e.target.closest('a[href="#register"]');
    if (anchor) { e.preventDefault(); const r = $('#register'); if (r) { r.scrollIntoView({ behavior: 'smooth', block: 'start' }); const fi = $('#f-name'); if (fi) setTimeout(() => fi.focus({ preventScroll: true }), 400); } return; }
    const join = e.target.closest('[data-join]');
    if (join && DEMO && join.getAttribute('href') === SAMPLE_URL) { e.preventDefault(); toast(t('demo.sampleLink')); return; }
    const cp = e.target.closest('[data-copy]');
    if (cp) { const v = cp.dataset.copy; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast(t('common.copied')), () => toast(v)); return; }
    const ic = e.target.closest('[data-ics]');
    if (ic) { const w = webinars().find(x => x.id === ic.dataset.ics); if (w) ics(w); return; }
    const tt = e.target.closest('[data-toast]');
    if (tt) { toast(t('demo.' + tt.dataset.toast)); return; }
    if (e.target.closest('a[href^="#/"]') && $('#drawer')) { $('#drawer').classList.remove('open'); }
    const wLink = e.target.closest('a');
    if (wLink && window.location.protocol !== 'file:') {
      const href = wLink.getAttribute('href');
      if (href && !href.startsWith('#') && !href.startsWith('mailto:') && !href.startsWith('tel:') && !href.startsWith('http') && wLink.target !== '_blank') {
        const p = prefix();
        const baseEvents = (p ? `/${p}events` : '/events');
        const baseWebinars = (p ? `/${p}webinars` : '/webinars');
        if (href.startsWith(baseEvents) || href.startsWith('/events') || href.startsWith(baseWebinars) || href.startsWith('/webinars')) {
          if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
            e.preventDefault();
            if ($('#drawer')) $('#drawer').classList.remove('open');
            if (location.pathname !== href && (location.pathname + '/') !== href && location.pathname !== (href + '/')) {
              try {
                history.pushState(null, '', href);
              } catch (_) {}
            }
            route();
            return;
          }
        }
      }
    }
    const sessionRow = e.target.closest('.session-row');
    if (sessionRow && !e.target.closest('a') && !e.target.closest('button')) {
      sessionRow.classList.toggle('is-open');
    }
  });
  $('#demoFab') && $('#demoFab').addEventListener('click', () => $('#demoPanel').classList.toggle('open'));

  let cdTimer = null;
  const expiredCdHandled = new Set();
  function tickCountdowns() {
    const now = Date.now();
    let hasExpired = false;
    $$('[data-cd]').forEach(el => {
      const cdKey = String(el.dataset.cd || '');
      let ms = Math.max(0, Date.parse(cdKey) - now);
      if (ms === 0 && cdKey && !expiredCdHandled.has(cdKey)) {
        expiredCdHandled.add(cdKey);
        hasExpired = true;
      }
      const v = { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 };
      Object.entries(v).forEach(([u, x]) => { const c = $(`[data-u="${u}"]`, el); if (c) c.textContent = pad2(x); });
    });
    // Real-time lifecycle auto-advancement: If countdown expires, micro-advance view once
    if (hasExpired) {
      setTimeout(() => { route(); }, 1800);
    }
  }

  /* ---------- router ---------- */
  function parseRoute() {
    // 1. Clean up legacy hash if present on http/https
    if (window.location.protocol !== 'file:' && location.hash && (location.hash.startsWith('#/webinars') || location.hash.startsWith('#/events'))) {
      const cleanSub = location.hash.replace(/^#\/?(webinars|events)\/?/i, '');
      const cleanUrl = `${SITE}${prefix()}events/${cleanSub}${cleanSub && !cleanSub.endsWith('/') ? '/' : ''}${location.search}`;
      try {
        history.replaceState(null, '', cleanUrl);
      } catch (_) {}
    }

    // 2. Pathname support (primary for clean URLs)
    const path = location.pathname.replace(/^\/+|\/+$/g, '');
    const segs = path.split('/').filter(Boolean);
    const segsLower = segs.map(s => s.toLowerCase());
    let wIdx = segsLower.indexOf('events');
    if (wIdx === -1) wIdx = segsLower.indexOf('webinars');
    if (wIdx !== -1) {
      const rest = segs.slice(wIdx + 1);
      if (!rest.length || rest[0] === 'index.html' || rest[0] === 'index.php') {
        return { page: 'list', slug: null };
      }
      if (rest[1] === 'thanks') {
        return { page: 'thanks', slug: rest[0] };
      }
      return { page: 'detail', slug: rest[0] };
    }

    // 3. Hash fallback (for demo panels or file: protocol)
    if (location.hash && location.hash.length > 1) {
      const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
      const first = p[0] ? p[0].toLowerCase() : '';
      if (first === 'events' || first === 'webinars') {
        if (!p[1]) return { page: 'list', slug: null };
        if (p[2] === 'thanks') return { page: 'thanks', slug: p[1] };
        return { page: 'detail', slug: p[1] };
      }
      if (p[0] === 'admin') return { page: 'admin', slug: null };
      if (p[0] === 'integration') return { page: 'integration', slug: null };
    }

    return { page: 'list', slug: null };
  }
  function routeName() { return parseRoute().page; }
  let timelineScrollHandler = null;
  function updateTimeline() {
    const passportNode = document.getElementById("central-passport-node");
    const track = document.getElementById("timeline-track");
    const steps = document.querySelectorAll(".timeline-step");

    if (!passportNode || !track || steps.length === 0) return;

    const trackRect = track.getBoundingClientRect();
    const isMobile = window.innerWidth < 640;
    const viewportCenter = window.innerHeight * 0.5;

    // Calculate max downward travel bound (stops precisely at Step 5 final badge center)
    const finalStep = steps[steps.length - 1];
    let maxTravel = trackRect.height;
    if (finalStep) {
      const finalBadge = finalStep.querySelector(".step-badge");
      if (finalBadge) {
        const badgeRect = finalBadge.getBoundingClientRect();
        maxTravel = badgeRect.top + (badgeRect.height / 2) - trackRect.top;
      }
    }

    // Terminate central line precisely behind the final checkmark badge
    const centralLine = document.getElementById("timeline-central-line") || track.querySelector(".timeline-central-line");
    if (centralLine && maxTravel > 0) {
      centralLine.style.height = `${maxTravel}px`;
    }

    // Clamp travel relative to track container & move floating node smoothly
    let relativeY = viewportCenter - trackRect.top;
    relativeY = Math.max(0, Math.min(relativeY, maxTravel));
    passportNode.style.top = `${relativeY}px`;

    // Actual center Y coordinate of floating play icon
    const nodeCenterY = trackRect.top + relativeY;
    const proximityThreshold = isMobile ? 80 : 110;
    const arriveThreshold = 28;

    steps.forEach((step) => {
      const badge = step.querySelector(".step-badge");
      if (!badge) return;

      const badgeRect = badge.getBoundingClientRect();
      const badgeCenter = badgeRect.top + badgeRect.height / 2;
      const stepNum = step.dataset.step;
      const label = document.getElementById("congrats-label");

      if (stepNum === "5") {
        if (nodeCenterY >= badgeCenter - arriveThreshold) {
          badge.classList.remove("bg-neutral-200", "text-neutral-600", "bg-amber-500", "text-neutral-950", "ring-amber-300/60");
          badge.classList.add("badge-passed-green", "ring-4", "ring-emerald-300/60", "scale-110", "shadow-xl");
          if (label) {
            label.classList.remove("text-neutral-500", "text-amber-600");
            label.classList.add("text-emerald-600");
          }
        } else {
          badge.classList.remove("badge-passed-green", "bg-amber-500", "text-white", "text-neutral-950", "ring-4", "ring-emerald-300/60", "ring-amber-300/60", "scale-110", "shadow-xl");
          badge.classList.add("bg-neutral-200", "text-neutral-600");
          if (label) {
            label.classList.remove("text-emerald-600", "text-amber-600");
            label.classList.add("text-neutral-500");
          }
        }
        return;
      }

      if (Math.abs(nodeCenterY - badgeCenter) < proximityThreshold) {
        badge.classList.remove("bg-neutral-200", "text-neutral-600", "badge-passed-green");
        badge.classList.add("bg-amber-500", "text-neutral-950", "ring-4", "ring-amber-300/60", "scale-110", "shadow-xl");
      } else if (badgeCenter < nodeCenterY) {
        badge.classList.remove("bg-neutral-200", "text-neutral-600", "bg-amber-500", "ring-4", "ring-amber-300/60", "scale-110", "shadow-xl");
        badge.classList.add("badge-passed-green");
      } else {
        badge.classList.remove("bg-amber-500", "badge-passed-green", "text-white", "text-neutral-950", "ring-4", "ring-amber-300/60", "scale-110", "shadow-xl");
        badge.classList.add("bg-neutral-200", "text-neutral-600");
      }
    });
  }

  function initTimelineAnimation() {
    if (timelineScrollHandler) {
      window.removeEventListener("scroll", timelineScrollHandler);
      window.removeEventListener("resize", timelineScrollHandler);
      timelineScrollHandler = null;
    }
    const track = document.getElementById("timeline-track");
    if (!track) return;

    timelineScrollHandler = () => {
      requestAnimationFrame(updateTimeline);
    };

    window.addEventListener("scroll", timelineScrollHandler, { passive: true });
    window.addEventListener("resize", timelineScrollHandler, { passive: true });
    requestAnimationFrame(updateTimeline);
  }

  function render() {
    const r = parseRoute();
    const main = $('#main');
    document.body.classList.remove(
      'events-list-view', 'events-detail-view', 'events-thanks-view',
      'events-admin-view', 'events-integration-view', 'events-notfound-view',
      'bg-neutral-950', 'text-white'
    );
    let html;
    if (r.page === 'list') {
      document.body.classList.add('events-list-view', 'bg-neutral-950', 'text-white');
      html = viewList();
    } else if (r.page === 'thanks') {
      document.body.classList.add('events-thanks-view');
      html = viewThanks(r.slug);
    } else if (r.page === 'detail') {
      document.body.classList.add('events-detail-view');
      html = viewDetail(r.slug);
    } else if (r.page === 'admin' && DEMO) {
      document.body.classList.add('events-admin-view');
      html = viewAdmin();
    } else if (r.page === 'integration' && DEMO) {
      document.body.classList.add('events-integration-view');
      html = viewIntegration();
    } else {
      document.body.classList.add('events-notfound-view');
      html = viewNotFound();
    }
    main.innerHTML = html;
    bindForm(); if (r.page === 'admin') bindAdmin();
    if (r.page === 'list') {
      bindSessionAccordions();
      bindHeroScrollButtons();
    }
    initHeroSlideshow();
    initTimelineAnimation();
    clearInterval(cdTimer); tickCountdowns(); if ($('[data-cd]')) cdTimer = setInterval(tickCountdowns, 1000);
  }
  function route() {
    render();
    if (location.hash === '#register') {
      setTimeout(() => {
        const target = $('#register') || $('#regForm');
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          const fi = $('#f-name');
          if (fi) setTimeout(() => fi.focus({ preventScroll: true }), 400);
        }
      }, 120);
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }
  window.addEventListener('hashchange', () => { if ($('#drawer')) $('#drawer').classList.remove('open'); route(); if ($('#main')) $('#main').focus({ preventScroll: true }); });
  window.addEventListener('popstate', () => { if ($('#drawer')) $('#drawer').classList.remove('open'); route(); });
  window.addEventListener('storage', e => {
    if (e.key === 'sgcms_webinars' || e.key === 'sgcms_webinars_live' || e.key === 'sgcms_webinars_data' || e.key === 'sgcms_webinar_schedule') {
      route();
    }
  });
  window.addEventListener('message', e => {
    if (e.data && (e.data.type === 'CMS_WEBINARS_UPDATED' || e.data.type === 'CMS_PREVIEW_RELOAD')) {
      route();
    }
  });

  renderShell();
  route();

  // Live dynamic sync with backend public JSON feed (zero-caching)
  if (typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
    fetch('/assets/data/webinars.json?v=' + Date.now())
      .then(r => r.ok ? r.json() : null)
      .then(feed => {
        if (!feed) return;
        const list = Array.isArray(feed) ? feed : (feed && feed.sgcms_webinars);
        if (Array.isArray(list) && list.length >= 1 && list[0] && (list[0].slug || list[0].id)) {
          const incomingMeta = (!Array.isArray(feed) && feed && typeof feed.series_meta === 'object') ? feed.series_meta : null;
          let prevSig = '';
          let nextSig = '';
          try {
            prevSig = JSON.stringify({ w: window.SGCMS_WEBINARS || null, m: window.SGCMS_SERIES_META || null });
            nextSig = JSON.stringify({ w: list, m: incomingMeta || window.SGCMS_SERIES_META || null });
          } catch (_) {}
          window.SGCMS_WEBINARS = list;
          if (incomingMeta) {
            window.SGCMS_SERIES_META = incomingMeta;
          }
          if (!prevSig || prevSig !== nextSig) {
            route();
          }
        }
      })
      .catch(() => {});
  }
})();
