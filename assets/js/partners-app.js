/* ==========================================================================
   Sharif Group — "Become a Partner" Portal Controller (Production)
   Multi-lingual (EN, FA, AR, ZH), Vanilla JS, No external dependencies.
   ========================================================================== */
(() => {
  'use strict';

  const urlParams = new URLSearchParams(window.location.search);
  const DEMO = urlParams.get('demo') === '1';
  let lastSubmittedPartnerName = '';
    const PRIMARY_CRM_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbzNChoriTzyurl89bGCiTsJW1BX9SB1gaIWLF7cxhJw-LvCoGj55idtWEoSQe_yG32d/exec";
  const UNIFIED_CRM_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbzNChoriTzyurl89bGCiTsJW1BX9SB1gaIWLF7cxhJw-LvCoGj55idtWEoSQe_yG32d/exec";
  const CRM_WEBHOOK_URL = PRIMARY_CRM_WEBHOOK_URL;
  const LANGS = ['fa', 'en', 'ar', 'zh'];
  const SITE = window.location.protocol === 'file:' ? 'https://www.sharifgroup.ae/' : '/';
  const COUNTRY_CODES = [
            { code: "+93", flag: "🇦🇫", name: "Afghanistan" },
            { code: "+355", flag: "🇦🇱", name: "Albania" },
            { code: "+213", flag: "🇩🇿", name: "Algeria" },
            { code: "+376", flag: "🇦🇩", name: "Andorra" },
            { code: "+244", flag: "🇦🇴", name: "Angola" },
            { code: "+1-268", flag: "🇦🇬", name: "Antigua and Barbuda" },
            { code: "+54", flag: "🇦🇷", name: "Argentina" },
            { code: "+374", flag: "🇦🇲", name: "Armenia" },
            { code: "+61", flag: "🇦🇺", name: "Australia" },
            { code: "+43", flag: "🇦🇹", name: "Austria" },
            { code: "+994", flag: "🇦🇿", name: "Azerbaijan" },
            { code: "+1-242", flag: "🇧🇸", name: "Bahamas" },
            { code: "+973", flag: "🇧🇭", name: "Bahrain" },
            { code: "+880", flag: "🇧🇩", name: "Bangladesh" },
            { code: "+1-246", flag: "🇧🇧", name: "Barbados" },
            { code: "+375", flag: "🇧🇾", name: "Belarus" },
            { code: "+32", flag: "🇧🇪", name: "Belgium" },
            { code: "+501", flag: "🇧🇿", name: "Belize" },
            { code: "+229", flag: "🇧🇯", name: "Benin" },
            { code: "+975", flag: "🇧🇹", name: "Bhutan" },
            { code: "+591", flag: "🇧🇴", name: "Bolivia" },
            { code: "+387", flag: "🇧🇦", name: "Bosnia and Herzegovina" },
            { code: "+267", flag: "🇧🇼", name: "Botswana" },
            { code: "+55", flag: "🇧🇷", name: "Brazil" },
            { code: "+673", flag: "🇧🇳", name: "Brunei" },
            { code: "+359", flag: "🇧🇬", name: "Bulgaria" },
            { code: "+226", flag: "🇧🇫", name: "Burkina Faso" },
            { code: "+257", flag: "🇧🇮", name: "Burundi" },
            { code: "+238", flag: "🇨🇻", name: "Cabo Verde" },
            { code: "+855", flag: "🇰🇭", name: "Cambodia" },
            { code: "+237", flag: "🇨🇲", name: "Cameroon" },
            { code: "+1", flag: "🇨🇦", name: "Canada" },
            { code: "+236", flag: "🇨🇫", name: "Central African Republic" },
            { code: "+235", flag: "🇹🇩", name: "Chad" },
            { code: "+56", flag: "🇨🇱", name: "Chile" },
            { code: "+86", flag: "🇨🇳", name: "China" },
            { code: "+57", flag: "🇨🇴", name: "Colombia" },
            { code: "+269", flag: "🇰🇲", name: "Comoros" },
            { code: "+242", flag: "🇨🇬", name: "Congo (Congo-Brazzaville)" },
            { code: "+506", flag: "🇨🇷", name: "Costa Rica" },
            { code: "+385", flag: "🇭🇷", name: "Croatia" },
            { code: "+53", flag: "🇨🇺", name: "Cuba" },
            { code: "+357", flag: "🇨🇾", name: "Cyprus" },
            { code: "+420", flag: "🇨🇿", name: "Czechia (Czech Republic)" },
            { code: "+243", flag: "🇨🇩", name: "Democratic Republic of the Congo" },
            { code: "+45", flag: "🇩🇰", name: "Denmark" },
            { code: "+253", flag: "🇩🇯", name: "Djibouti" },
            { code: "+1-767", flag: "🇩🇲", name: "Dominica" },
            { code: "+1-809", flag: "🇩🇴", name: "Dominican Republic" },
            { code: "+593", flag: "🇪🇨", name: "Ecuador" },
            { code: "+20", flag: "🇪🇬", name: "Egypt" },
            { code: "+503", flag: "🇸🇻", name: "El Salvador" },
            { code: "+240", flag: "🇬🇶", name: "Equatorial Guinea" },
            { code: "+291", flag: "🇪🇷", name: "Eritrea" },
            { code: "+372", flag: "🇪🇪", name: "Estonia" },
            { code: "+268", flag: "🇸🇿", name: "Eswatini" },
            { code: "+251", flag: "🇪🇹", name: "Ethiopia" },
            { code: "+679", flag: "🇫🇯", name: "Fiji" },
            { code: "+358", flag: "🇫🇮", name: "Finland" },
            { code: "+33", flag: "🇫🇷", name: "France" },
            { code: "+241", flag: "🇬🇦", name: "Gabon" },
            { code: "+220", flag: "🇬🇲", name: "Gambia" },
            { code: "+995", flag: "🇬🇪", name: "Georgia" },
            { code: "+49", flag: "🇩🇪", name: "Germany" },
            { code: "+233", flag: "🇬🇭", name: "Ghana" },
            { code: "+30", flag: "🇬🇷", name: "Greece" },
            { code: "+1-473", flag: "🇬🇩", name: "Grenada" },
            { code: "+502", flag: "🇬🇹", name: "Guatemala" },
            { code: "+224", flag: "🇬🇳", name: "Guinea" },
            { code: "+245", flag: "🇬🇼", name: "Guinea-Bissau" },
            { code: "+592", flag: "🇬🇾", name: "Guyana" },
            { code: "+509", flag: "🇭🇹", name: "Haiti" },
            { code: "+504", flag: "🇭🇳", name: "Honduras" },
            { code: "+36", flag: "🇭🇺", name: "Hungary" },
            { code: "+354", flag: "🇮🇸", name: "Iceland" },
            { code: "+91", flag: "🇮🇳", name: "India" },
            { code: "+62", flag: "🇮🇩", name: "Indonesia" },
            { code: "+98", flag: "🇮🇷", name: "Iran" },
            { code: "+964", flag: "🇮🇶", name: "Iraq" },
            { code: "+353", flag: "🇮🇪", name: "Ireland" },
            { code: "+972", flag: "🇮🇱", name: "Israel" },
            { code: "+39", flag: "🇮🇹", name: "Italy" },
            { code: "+225", flag: "🇨🇮", name: "Ivory Coast" },
            { code: "+1-876", flag: "🇯🇲", name: "Jamaica" },
            { code: "+81", flag: "🇯🇵", name: "Japan" },
            { code: "+962", flag: "🇯🇴", name: "Jordan" },
            { code: "+7", flag: "🇰🇿", name: "Kazakhstan" },
            { code: "+254", flag: "🇰🇪", name: "Kenya" },
            { code: "+686", flag: "🇰🇮", name: "Kiribati" },
            { code: "+965", flag: "🇰🇼", name: "Kuwait" },
            { code: "+996", flag: "🇰🇬", name: "Kyrgyzstan" },
            { code: "+856", flag: "🇱🇦", name: "Laos" },
            { code: "+371", flag: "🇱🇻", name: "Latvia" },
            { code: "+961", flag: "🇱🇧", name: "Lebanon" },
            { code: "+266", flag: "🇱🇸", name: "Lesotho" },
            { code: "+231", flag: "🇱🇷", name: "Liberia" },
            { code: "+218", flag: "🇱🇾", name: "Libya" },
            { code: "+423", flag: "🇱🇮", name: "Liechtenstein" },
            { code: "+370", flag: "🇱🇹", name: "Lithuania" },
            { code: "+352", flag: "🇱🇺", name: "Luxembourg" },
            { code: "+261", flag: "🇲🇬", name: "Madagascar" },
            { code: "+265", flag: "🇲🇼", name: "Malawi" },
            { code: "+60", flag: "🇲🇾", name: "Malaysia" },
            { code: "+960", flag: "🇲🇻", name: "Maldives" },
            { code: "+223", flag: "🇲🇱", name: "Mali" },
            { code: "+356", flag: "🇲🇹", name: "Malta" },
            { code: "+692", flag: "🇲🇭", name: "Marshall Islands" },
            { code: "+222", flag: "🇲🇷", name: "Mauritania" },
            { code: "+230", flag: "🇲🇺", name: "Mauritius" },
            { code: "+52", flag: "🇲🇽", name: "Mexico" },
            { code: "+691", flag: "🇫🇲", name: "Micronesia" },
            { code: "+373", flag: "🇲🇩", name: "Moldova" },
            { code: "+377", flag: "🇲🇨", name: "Monaco" },
            { code: "+976", flag: "🇲🇳", name: "Mongolia" },
            { code: "+382", flag: "🇲🇪", name: "Montenegro" },
            { code: "+212", flag: "🇲🇦", name: "Morocco" },
            { code: "+258", flag: "🇲🇿", name: "Mozambique" },
            { code: "+95", flag: "🇲🇲", name: "Myanmar" },
            { code: "+264", flag: "🇳🇦", name: "Namibia" },
            { code: "+674", flag: "🇳🇷", name: "Nauru" },
            { code: "+977", flag: "🇳🇵", name: "Nepal" },
            { code: "+31", flag: "🇳🇱", name: "Netherlands" },
            { code: "+64", flag: "🇳🇿", name: "New Zealand" },
            { code: "+505", flag: "🇳🇮", name: "Nicaragua" },
            { code: "+227", flag: "🇳🇪", name: "Niger" },
            { code: "+234", flag: "🇳🇬", name: "Nigeria" },
            { code: "+850", flag: "🇰🇵", name: "North Korea" },
            { code: "+389", flag: "🇲🇰", name: "North Macedonia" },
            { code: "+47", flag: "🇳🇴", name: "Norway" },
            { code: "+968", flag: "🇴🇲", name: "Oman" },
            { code: "+92", flag: "🇵🇰", name: "Pakistan" },
            { code: "+680", flag: "🇵🇼", name: "Palau" },
            { code: "+970", flag: "🇵🇸", name: "Palestine" },
            { code: "+507", flag: "🇵🇦", name: "Panama" },
            { code: "+675", flag: "🇵🇬", name: "Papua New Guinea" },
            { code: "+595", flag: "🇵🇾", name: "Paraguay" },
            { code: "+51", flag: "🇵🇪", name: "Peru" },
            { code: "+63", flag: "🇵🇭", name: "Philippines" },
            { code: "+48", flag: "🇵🇱", name: "Poland" },
            { code: "+351", flag: "🇵🇹", name: "Portugal" },
            { code: "+974", flag: "🇶🇦", name: "Qatar" },
            { code: "+40", flag: "🇷🇴", name: "Romania" },
            { code: "+7", flag: "🇷🇺", name: "Russia" },
            { code: "+250", flag: "🇷🇼", name: "Rwanda" },
            { code: "+1-869", flag: "🇰🇳", name: "Saint Kitts and Nevis" },
            { code: "+1-758", flag: "🇱🇨", name: "Saint Lucia" },
            { code: "+1-784", flag: "🇻🇨", name: "Saint Vincent and the Grenadines" },
            { code: "+685", flag: "🇼🇸", name: "Samoa" },
            { code: "+378", flag: "🇸🇲", name: "San Marino" },
            { code: "+239", flag: "🇸🇹", name: "Sao Tome and Principe" },
            { code: "+966", flag: "🇸🇦", name: "Saudi Arabia" },
            { code: "+221", flag: "🇸🇳", name: "Senegal" },
            { code: "+381", flag: "🇷🇸", name: "Serbia" },
            { code: "+248", flag: "🇸🇨", name: "Seychelles" },
            { code: "+232", flag: "🇸🇱", name: "Sierra Leone" },
            { code: "+65", flag: "🇸🇬", name: "Singapore" },
            { code: "+421", flag: "🇸🇰", name: "Slovakia" },
            { code: "+386", flag: "🇸🇮", name: "Slovenia" },
            { code: "+677", flag: "🇸🇧", name: "Solomon Islands" },
            { code: "+252", flag: "🇸🇴", name: "Somalia" },
            { code: "+27", flag: "🇿🇦", name: "South Africa" },
            { code: "+82", flag: "🇰🇷", name: "South Korea" },
            { code: "+211", flag: "🇸🇸", name: "South Sudan" },
            { code: "+34", flag: "🇪🇸", name: "Spain" },
            { code: "+94", flag: "🇱🇰", name: "Sri Lanka" },
            { code: "+249", flag: "🇸🇩", name: "Sudan" },
            { code: "+597", flag: "🇸🇷", name: "Suriname" },
            { code: "+46", flag: "🇸🇪", name: "Sweden" },
            { code: "+41", flag: "🇨🇭", name: "Switzerland" },
            { code: "+963", flag: "🇸🇾", name: "Syria" },
            { code: "+992", flag: "🇹🇯", name: "Tajikistan" },
            { code: "+255", flag: "🇹🇿", name: "Tanzania" },
            { code: "+66", flag: "🇹🇭", name: "Thailand" },
            { code: "+670", flag: "🇹🇱", name: "Timor-Leste" },
            { code: "+228", flag: "🇹🇬", name: "Togo" },
            { code: "+676", flag: "🇹🇴", name: "Tonga" },
            { code: "+1-868", flag: "🇹🇹", name: "Trinidad and Tobago" },
            { code: "+216", flag: "🇹🇳", name: "Tunisia" },
            { code: "+90", flag: "🇹🇷", name: "Turkey" },
            { code: "+993", flag: "🇹🇲", name: "Turkmenistan" },
            { code: "+688", flag: "🇹🇻", name: "Tuvalu" },
            { code: "+256", flag: "🇺🇬", name: "Uganda" },
            { code: "+380", flag: "🇺🇦", name: "Ukraine" },
            { code: "+971", flag: "🇦🇪", name: "United Arab Emirates" },
            { code: "+44", flag: "🇬🇧", name: "United Kingdom" },
            { code: "+1", flag: "🇺🇸", name: "United States of America" },
            { code: "+598", flag: "🇺🇾", name: "Uruguay" },
            { code: "+998", flag: "🇺🇿", name: "Uzbekistan" },
            { code: "+678", flag: "🇻🇺", name: "Vanuatu" },
            { code: "+379", flag: "🇻🇦", name: "Vatican City" },
            { code: "+58", flag: "🇻🇪", name: "Venezuela" },
            { code: "+84", flag: "🇻🇳", name: "Vietnam" },
            { code: "+967", flag: "🇾🇪", name: "Yemen" },
            { code: "+260", flag: "🇿🇲", name: "Zambia" },
            { code: "+263", flag: "🇿🇼", name: "Zimbabwe" }
        ]
  const I18N = window.PARTNER_I18N;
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
  const K = { lang: 'sgp.lang', apps: 'sgp.applications', last: 'sgp.last' };

  /* ---------- language resolution ---------- */
  const pathParts = window.location.pathname.replace(/^\/+/, '').split('/');
  const pathLang = LANGS.includes(pathParts[0]) ? pathParts[0] : null;
  const urlLang = urlParams.get('lang');
  let lang = pathLang || (LANGS.includes(urlLang) ? urlLang : (LANGS.includes(store.get(K.lang)) ? store.get(K.lang) : 'en'));
  const L = () => I18N[lang] || I18N.en;
  function t(path, vars) {
    let v = path.split('.').reduce((o, k) => (o == null ? o : o[k]), L().partners);
    if (v == null) v = path.split('.').reduce((o, k) => (o == null ? o : o[k]), I18N.en.partners);
    if (typeof v === 'string' && vars) v = v.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
    return v;
  }
  const loc = () => ({ fa: 'fa-IR', ar: 'ar-AE', zh: 'zh-CN', en: 'en-GB' }[lang]);
  const n = x => new Intl.NumberFormat(loc()).format(x);
  const pad2 = x => new Intl.NumberFormat(loc(), { minimumIntegerDigits: 2 }).format(x);
  const prefix = () => (lang === 'en' ? '' : lang + '/');

  /* ---------- iconography ---------- */
  const I = {
    chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M6 9l6 6 6-6"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    arrow: '<svg class="flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12l5 5L20 7"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>',
    handshake: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.6A5 5 0 0 1 22 19.5"/></svg>',
    building: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/></svg>',
    briefcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    headset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    cap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    passport: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 17h6"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>'
  };

  const isFile = window.location.protocol === 'file:';
  const ROOT_PATH = isFile ? (window.location.pathname.includes('/partners') ? '../' : './') : '/';
  const LOGO = isFile ? (window.location.pathname.includes('/partners') ? '../assets/images/logo.svg' : 'assets/images/logo.svg') : '/assets/images/logo.svg';
  const FOOTER_LOGO = ROOT_PATH + 'assets/images/vector_2d09c4bb.svg';
  const IMC_LOGO = ROOT_PATH + '/assets/images/imclogo.webp';
  const FOOTER_VIDEO = ROOT_PATH + 'assets/videos/footer_bg_e58bba71.mp4';
  let footerCanvasAnimId = null;
  const imgRel = path => (window.location.protocol === 'file:' ? 'assets/images/' : '/assets/images/') + path;

  /* ---------- shell: header / footer ---------- */
  function navItems() {
    const N = L().nav, p = prefix();
    return [
      { h: SITE + p + 'citizenshipbyinvestment/', l: N.citizenship, dd: 'cbi' },
      { h: SITE + p + 'residencybyinvestment/', l: N.residency, dd: 'rbi' },
      { h: SITE + p + 'realestate/', l: N.moreServices, dd: 'services' },
      { h: SITE + p + 'aboutus/', l: N.aboutUs, dd: 'about', active: 1 },
      { h: SITE + p + 'contact/', l: N.contact },
      { h: SITE + p + 'blog/', l: N.blog },
      { h: SITE + p + 'webinars/', l: N.webinars }
    ];
  }

  function headerHTML(staticCopy) {
    const N = L().nav, F = L().footer, p = prefix();
    const langs = LANGS.map(c => `<button type="button" data-lang="${c}" aria-current="${c === lang}"><span lang="${c}">${esc(I18N[c]?.meta?.name || c.toUpperCase())}</span><small>${c.toUpperCase()}</small></button>`).join('');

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
                <a class="mm-all-btn caps" href="${SITE + p}citizenshipbyinvestment/">${esc(N.allCitizenship || 'All Programmes')}</a>
              </div>
              <div class="mm-col">
                <div class="mm-col-head caps">${esc(N.caribbeanPortfolios || 'Caribbean Portfolios')}</div>
                <ul class="mm-list">
                  <li><a href="${SITE + p}programs/citizenshipbyinvestment/dominica/"><img src="https://flagcdn.com/dm.svg" alt="Dominica" width="48" height="32" class="flag-icon"><span>${esc(F.cbi?.dominica || 'Dominica | Passport')}</span></a></li>
                  <li><a href="${SITE + p}programs/citizenshipbyinvestment/stkitts/"><img src="https://flagcdn.com/kn.svg" alt="St. Kitts & Nevis" width="48" height="32" class="flag-icon"><span>${esc(F.cbi?.kitts || 'St. Kitts & Nevis | Passport')}</span></a></li>
                  <li><a href="${SITE + p}programs/citizenshipbyinvestment/antiguaandbarbuda/"><img src="https://flagcdn.com/ag.svg" alt="Antigua & Barbuda" width="48" height="32" class="flag-icon"><span>${esc(F.cbi?.antigua || 'Antigua & Barbuda | Passport')}</span></a></li>
                  <li><a href="${SITE + p}programs/citizenshipbyinvestment/stlucia/"><img src="https://flagcdn.com/lc.svg" alt="Saint Lucia" width="48" height="32" class="flag-icon"><span>${esc(F.cbi?.lucia || 'Saint Lucia | Passport')}</span></a></li>
                  <li><a href="${SITE + p}programs/citizenshipbyinvestment/grenada/"><img src="https://flagcdn.com/gd.svg" alt="Grenada" width="48" height="32" class="flag-icon"><span>${esc(F.cbi?.grenada || 'Grenada | Passport')}</span></a></li>
                </ul>
              </div>
              <div class="mm-col">
                <div class="mm-col-head caps mm-col-head--alt">${esc(N.globalPortfolios || 'Global Portfolios')}</div>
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
                <a class="mm-all-btn caps" href="${SITE + p}residencybyinvestment/">${esc(N.allResidency || 'All Programmes')}</a>
              </div>
              <div class="mm-col">
                <div class="mm-col-head caps">${esc(N.goldenVisas || 'European Golden Visas')}</div>
                <ul class="mm-list">
                  <li><a href="${SITE + p}programs/residencybyinvestment/portugal/"><img src="https://flagcdn.com/pt.svg" alt="Portugal" width="48" height="32" class="flag-icon"><span>${esc(F.rbi?.portugal || 'Portugal | Golden Visa')}</span></a></li>
                  <li><a href="${SITE + p}programs/residencybyinvestment/greece/"><img src="https://flagcdn.com/gr.svg" alt="Greece" width="48" height="32" class="flag-icon"><span>${esc(F.rbi?.greece || 'Greece | Golden Visa')}</span></a></li>
                </ul>
              </div>
              <div class="mm-col">
                <div class="mm-col-head caps mm-col-head--alt">${esc(N.americasMiddleEast || 'Americas & UAE')}</div>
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
                <a class="mm-all-btn caps" href="${SITE + p}realestate/">${esc(N.allServices || 'Explore All')}</a>
              </div>
              <div class="mm-cards-grid">
                <a class="mm-card" href="${SITE + p}realestate/">
                  <img src="${imgRel('isdubairealestateago_3194a5.webp')}" alt="Real Estate">
                  <div class="mm-card-overlay"></div>
                  <span class="mm-card-title caps">${esc(N.realEstate || 'Prime Real Estate')}</span>
                </a>
                <a class="mm-card" href="${SITE + p}educationaladvisory/">
                  <img src="${imgRel('photo-154133990719_46b647.webp')}" alt="Educational Advisory">
                  <div class="mm-card-overlay"></div>
                  <span class="mm-card-title caps">${esc(N.education || 'Educational Advisory')}</span>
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

        <!-- About Us with Mega Menu & Become a Partner link -->
        <div class="nav-item has-dd is-active" data-dd="about">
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
                  <img src="${imgRel('/assets/images/founder-ali-sharif.webp')}" alt="Ali Sharif">
                  <div class="mm-card-overlay"></div>
                  <span class="mm-card-title caps">${esc(N.aboutFounder || N.aboutAli)}</span>
                </a>
                <a class="mm-card" href="${SITE + p}socialresponsibility/">
                  <img src="${imgRel('photo-148852178799_7302db.webp')}" alt="Social Responsibility">
                  <div class="mm-card-overlay"></div>
                  <span class="mm-card-title caps">${esc(N.socialResp)}</span>
                </a>
                <a class="mm-card mm-card--partner is-active" href="${SITE + p}partners/">
                  <img src="${imgRel('card.webp')}" alt="Become a Partner" loading="lazy">
                  <div class="mm-card-overlay mm-card-overlay--gold"></div>
                  <span class="mm-card-title caps">${esc(N.becomePartner)}</span>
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
        <a class="nav-link caps" href="${SITE + p}webinars/">${esc(N.webinars)}</a>
      </nav>
      </div>

      <div class="header-actions">
        <a class="pill pill--bronze caps" href="${SITE + p}eligibilitychecker/">${esc(N.eligibilityChecker)}</a>
        <a class="pill caps" href="${SITE + p}contact/">${esc(N.bookConsultation)}</a>
        <div class="lang"${staticCopy ? '' : ' id="langBox"'}>
          <button class="lang-btn" type="button" aria-haspopup="true" aria-expanded="false">${I.globe}<span>${esc(L().meta.code)}</span>${I.chev}</button>
          <div class="lang-menu" role="menu">${langs}</div>
        </div>
        <button class="burger" type="button" aria-label="Menu" aria-expanded="false"${staticCopy ? '' : ' id="burger"'}>${I.menu}</button>
      </div></div>`;
  }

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

    function prepareVideo(v) {
      if (!v || v._videoHydrated) return;
      v._videoHydrated = true;
      v.muted = true;
      v.playsInline = true;
      v.preload = 'auto';
      const srcEl = v.querySelector('source');
      const rawSrc = srcEl ? (srcEl.getAttribute('src') || srcEl.getAttribute('data-src') || FOOTER_VIDEO) : FOOTER_VIDEO;
      if (srcEl && !srcEl.getAttribute('src')) {
        srcEl.src = rawSrc;
        srcEl.setAttribute('src', rawSrc);
      }
      if (!v.src) v.src = rawSrc;
      try { v.load(); } catch (_) {}
    }

    function hydrateFooterVideos() {
      if (v1Attached) return;
      v1Attached = true;
      prepareVideo(v1);
      v1.addEventListener('canplaythrough', () => {
        if (v2Attached) return;
        v2Attached = true;
        prepareVideo(v2);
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
        crossfadeAlpha = 0;
      }
      if (isFading) {
        crossfadeAlpha += 0.035;
        if (crossfadeAlpha >= 1) {
          crossfadeAlpha = 1;
          isFading = false;
          activeVideo.pause();
          const temp = activeVideo;
          activeVideo = standbyVideo;
          standbyVideo = temp;
        }
      }
      try {
        if (activeVideo.readyState >= 2) {
          ctx.globalAlpha = 1.0;
          ctx.drawImage(activeVideo, 0, 0, canvas.width, canvas.height);
        }
        if (isFading && standbyVideo.readyState >= 2) {
          ctx.globalAlpha = crossfadeAlpha;
          ctx.drawImage(standbyVideo, 0, 0, canvas.width, canvas.height);
        }
      } catch (err) {}
      footerCanvasAnimId = requestAnimationFrame(renderFrame);
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        isFooterVisible = entry.isIntersecting;
        if (isFooterVisible) {
          hydrateFooterVideos();
          resizeCanvas();
          activeVideo.play().catch(() => {});
          if (!footerCanvasAnimId) footerCanvasAnimId = requestAnimationFrame(renderFrame);
        } else {
          activeVideo.pause();
          standbyVideo.pause();
          if (footerCanvasAnimId) {
            cancelAnimationFrame(footerCanvasAnimId);
            footerCanvasAnimId = null;
          }
        }
      });
    }, { rootMargin: "250px" });

    const footerElem = document.getElementById("siteFooter");
    if (footerElem) observer.observe(footerElem);
  }

  function footerHTML() {
    const F = L().footer || {}, p = prefix();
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

      <!-- FOOTER CONTENT (MATCHING LIVE WEBSITE 5-COLUMN FOOTER EXACTLY) -->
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
            <p class="flex items-start"><i class="fa-solid fa-location-dot mt-1 mr-3 text-luxury-gold text-sm foot-ico"></i> <a class="hover:text-white transition" href="https://www.google.com/maps/place/SHARIF+GROUP/@25.1876327,55.2668163,21z/data=!4m6!3m5!1s0x3e5f694bf1864203:0x7f002413ffede264!8m2!3d25.1876174!4d55.26677!16s%2Fg%2F11k4ryw3_k?hl=en&entry=ttu&g_ep=EgoyMDI2MTExOC4xIKXMDSoASAFQAw%3D%3D" target="_blank" rel="noopener noreferrer"><span>${esc(F.address || '116, The Binary Tower, Business Bay, Dubai, United Arab Emirates')}</span></a></p>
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
          <p class="text-[11px] uppercase tracking-[0.2em] text-luxury-gold font-bold mb-6 foot-col-title mb-6">${esc(F.quickLinks || 'Quick Links')}</p>
          <ul class="space-y-2.5 text-xs text-neutral-300 foot-link-list space-y-2.5">
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}">${esc(F.home || 'Home')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}aboutus/">${esc(F.aboutSharif || 'About | Sharif Group')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}about-founder/">${esc(F.aboutAli || 'About | Ali Sharif')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}socialresponsibility/">${esc(F.socialResp || 'Social Responsibility')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}citizenshipbyinvestment/">${esc(F.citizenshipPrograms || 'Citizenship Programs')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}residencybyinvestment/">${esc(F.residencyPrograms || 'Residency Programs')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}realestate/">${esc(F.realEstate || 'Real Estate')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}educationaladvisory/">${esc(F.educationalAdvisory || 'Educational Advisory')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}contact/">${esc(F.contactUs || 'Contact Us')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}blog/">${esc(F.insightsBlog || 'Insights & Blog')}</a></li>
            <li><a class="hover:text-luxury-gold transition inline-flex items-center gap-1.5 foot-new-row" href="${SITE + p}events/"><span>${esc(F.webinars || 'Events')}</span></a></li>
            <li><a class="hover:text-luxury-gold transition inline-flex items-center gap-1.5 foot-new-row" href="${SITE + p}partners/"><span>${esc(F.partnerWithUs || 'Partner With Us')}</span></a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}eligibilitychecker/">${esc(F.eligibilityChecker || 'Eligibility Checker')}</a></li>
          </ul>
        </div>

        <!-- Col 3: Citizenship Programs -->
        <div class="foot-col">
          <p class="text-[11px] uppercase tracking-[0.2em] text-luxury-gold font-bold mb-4 foot-col-title mb-4">${esc(F.citizenshipProgramsCol || 'Citizenship Programs')}</p>
          <ul class="space-y-2 text-xs text-neutral-300 foot-link-list space-y-2">
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}programs/citizenshipbyinvestment/dominica/">${esc(F.cbi?.dominica || 'Dominica | Passport')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}programs/citizenshipbyinvestment/stkitts/">${esc(F.cbi?.kitts || 'St. Kitts & Nevis | Passport')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}programs/citizenshipbyinvestment/antiguaandbarbuda/">${esc(F.cbi?.antigua || 'Antigua & Barbuda | Passport')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}programs/citizenshipbyinvestment/stlucia/">${esc(F.cbi?.lucia || 'Saint Lucia | Passport')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}programs/citizenshipbyinvestment/grenada/">${esc(F.cbi?.grenada || 'Grenada | Passport')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}programs/citizenshipbyinvestment/vanuatu/">${esc(F.cbi?.vanuatu || 'Vanuatu | Passport')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}programs/citizenshipbyinvestment/sao-tome-and-principe/">${esc(F.cbi?.saotome || 'São Tomé and Príncipe | Passport')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}programs/citizenshipbyinvestment/nauru/">${esc(F.cbi?.nauru || 'Republic of Nauru | Passport')}</a></li>
          </ul>
        </div>

        <!-- Col 4: Residency & Other Services -->
        <div class="foot-col">
          <p class="text-[11px] uppercase tracking-[0.2em] text-luxury-gold font-bold mb-4 foot-col-title mb-4">${esc(F.residencyProgramsCol || 'Residency Programs')}</p>
          <ul class="space-y-2 text-xs text-neutral-300 mb-6 foot-link-list space-y-2 mb-6">
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}programs/residencybyinvestment/portugal/">${esc(F.rbi?.portugal || 'Portugal | Golden Visa')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}programs/residencybyinvestment/greece/">${esc(F.rbi?.greece || 'Greece | Golden Visa')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}programs/residencybyinvestment/panama/">${esc(F.rbi?.panama || 'Panama | Golden Visa')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}programs/residencybyinvestment/uae/">${esc(F.rbi?.uae || 'United Arab Emirates | Golden Visa')}</a></li>
          </ul>
          <p class="text-[11px] uppercase tracking-[0.2em] text-luxury-gold font-bold mb-3 foot-col-title mb-3">${esc(F.otherServices || 'Other Services')}</p>
          <ul class="space-y-2 text-xs text-neutral-300 foot-link-list space-y-2">
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}realestate/">${esc(F.realEstate || 'Real Estate')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}educationaladvisory/">${esc(F.educationalAdvisory || 'Educational Advisory')}</a></li>
          </ul>
        </div>

        <!-- Col 5: Legal Frameworks -->
        <div class="foot-col">
          <p class="text-[11px] uppercase tracking-[0.2em] text-luxury-gold font-bold mb-6 foot-col-title mb-6">${esc(F.legalFrameworks || 'Legal Frameworks')}</p>
          <ul class="space-y-3 text-xs text-neutral-300 foot-link-list space-y-3">
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}privacypolicy/">${esc(F.privacyPolicy || 'Privacy Policy')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}termsofuse/">${esc(F.termsOfUse || 'Terms of Use')}</a></li>
            <li><a class="hover:text-luxury-gold transition" href="${SITE + p}cookiepolicy/">${esc(F.cookiePolicy || 'Cookie Policy')}</a></li>
          </ul>
        </div>
      </div>

      <!-- Foot Bottom Bar -->
      <div class="max-w-7xl mx-auto px-6 pt-8 border-t border-neutral-700/50 text-[11px] text-neutral-400 font-light relative z-30 foot-bottom-bar">
        <div class="flex flex-col md:flex-row justify-between items-center gap-4 foot-bottom-inner">
          <p>${esc(F.allRightsReserved || '© 2026 Sharif Group. All Rights Reserved.')}</p>
          <p class="text-xs foot-credit">
            <span>${esc(F.designedBy || 'Designed and Developed by')}</span> <a class="font-bold hover:underline text-white dmb-link" href="https://www.digitalmediabombay.com" target="_blank" rel="noopener noreferrer">Digital Media <span class="text-[#e4aa25]">Bombay</span></a>
          </p>
        </div>
      </div>`;
  }

  function renderShell() {
    const M = L().meta, F = L().footer, N = L().nav, p = prefix();
    document.documentElement.lang = lang;
    document.documentElement.dir = M.dir;
    document.body.className = 'lang-' + lang;
    const skipEl = $('.skip');
    if (skipEl) skipEl.textContent = t('common.skip');

    // Mount Universal Navigation only if legacy static container is present without SSR {{NAVBAR}}
    const siteHeaderEl = $('#siteHeader');
    if (siteHeaderEl && !document.getElementById('main-header')) {
      if (typeof window.mountUniversalNavbar === 'function') {
        window.mountUniversalNavbar('#siteHeader');
        const legacyDrawer = $('#drawer');
        if (legacyDrawer) legacyDrawer.style.display = 'none';
      } else {
        siteHeaderEl.innerHTML = headerHTML(false);
        const drawerEl = $('#drawer');
        if (drawerEl) {
          drawerEl.innerHTML = navItems().map(i => `<a href="${i.h}">${esc(i.l)}</a>${i.about ? `<a class="drawer-sub is-active" href="${SITE + p}partners/">${esc(N.becomePartner)}</a>` : ''}`).join('') +
            `<div class="drawer-ctas"><a href="${SITE + p}eligibilitychecker/">${esc(N.eligibilityChecker)}</a><a class="solid" href="${SITE + p}contact/">${esc(N.bookConsultation)}</a></div>`;
        }
      }
    }

    // Mount fallback footer only if SSR {{FOOTER}} is absent
    const siteFooterEl = $('#siteFooter');
    if (siteFooterEl && !document.querySelector('footer:not(#siteFooter)')) {
      siteFooterEl.innerHTML = footerHTML();
      initFooterCanvas();
    }

    $('meta[name="description"]')?.setAttribute('content', M.description);

    // Synchronize language switching with Universal Navbar
    window.__SG_ON_LANG_CHANGE__ = setLang;

    // Language dropdown toggle (fallback)
    const box = $('#langBox'), btn = box ? $('.lang-btn', box) : null;
    if (box && btn) {
      btn.addEventListener('click', e => { e.stopPropagation(); const o = box.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
      $$('[data-lang]', box).forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
    }

    // Burger menu toggle (fallback)
    const bg = $('#burger');
    if (bg) {
      bg.addEventListener('click', () => {
        const dr = $('#drawer');
        dr.style.top = Math.max(0, $('#siteHeader').getBoundingClientRect().bottom) + 'px';
        const o = dr.classList.toggle('open');
        bg.setAttribute('aria-expanded', o);
        bg.innerHTML = o ? I.x : I.menu;
      });
    }

    // Desktop hover & click handling for mega menus (fallback)
    let mmTimer = null;
    const closeAllMegaMenus = () => {
      clearTimeout(mmTimer);
      $$('.has-dd').forEach(d => d.classList.remove('is-open'));
    };

    $$('.has-dd').forEach(item => {
      const link = $('.nav-link', item);
      const menu = $('.mega-menu', item);

      item.addEventListener('mouseenter', () => {
        if (window.innerWidth >= 1024) {
          clearTimeout(mmTimer);
          $$('.has-dd').forEach(d => { if (d !== item) d.classList.remove('is-open'); });
          item.classList.add('is-open');
        }
      });

      item.addEventListener('mouseleave', () => {
        if (window.innerWidth >= 1024) {
          clearTimeout(mmTimer);
          mmTimer = setTimeout(closeAllMegaMenus, 250);
        }
      });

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
    store.set(K.lang, c);
    if (window.location.protocol === 'file:') {
      const u = new URL(location.href); u.searchParams.set('lang', c); history.replaceState(null, '', u);
      lang = c; renderShell(); route();
    } else {
      const r = parseRoute();
      let targetPath = (c === 'en' ? '' : '/' + c) + '/partners/';
      if (r.page === 'thanks') targetPath += 'thanks/';
      window.location.href = targetPath + (DEMO ? '?demo=1' : '');
    }
  }

  /* ---------- PARTNER PAGE ---------- */
  const typeIcon = { agency: I.building, firm: I.briefcase, individual: I.user };
  const whyIcons = [I.headset, I.file, I.chart, I.cap, I.book, I.pin];
  const HERO_BG_IMAGES = ['partner-1.webp', 'partner-2.webp', 'partner-3.webp', 'partner-4.webp', 'partner-5.webp'];

  function getPartnerImgUrl(imgName) {
    if (window.location.protocol === 'file:') {
      return (window.location.pathname.includes('/partners') || window.location.pathname.includes('\\partners'))
        ? ('../assets/images/' + imgName)
        : ('assets/images/' + imgName);
    }
    if (window.location.pathname.includes('/sharif-partners-demo/')) {
      return 'assets/images/' + imgName;
    }
    return '/assets/images/' + imgName;
  }

  function heroSlideshowHTML() {
    return `
    <div class="hero-slides-wrapper" aria-hidden="true">
      ${HERO_BG_IMAGES.map((img, i) => `
        <div class="hero-slide${i === 0 ? ' is-active' : ''}" style="background-image: linear-gradient(rgba(11,15,20,0.58), rgba(11,15,20,0.72)), url('${getPartnerImgUrl(img)}');"></div>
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
    const slides = document.querySelectorAll('.contact-hero-slide');
    if (slides.length > 1) {
      let currentSlide = 0;
      heroSlideshowTimer = setInterval(() => {
        if (!slides[currentSlide]) return;
        slides[currentSlide].style.opacity = '0';
        currentSlide = (currentSlide + 1) % slides.length;
        const nextSlide = slides[currentSlide];
        if (!nextSlide) return;
        if (nextSlide.dataset.bg && !nextSlide.style.backgroundImage) {
          nextSlide.style.backgroundImage = nextSlide.dataset.bg;
        }
        nextSlide.style.opacity = '1';
      }, 5000);
      return;
    }
    const legacySlides = document.querySelectorAll('.hero-slide');
    if (!legacySlides.length) return;
    let current = 0;
    heroSlideshowTimer = setInterval(() => {
      if (!legacySlides[current]) return;
      legacySlides[current].classList.remove('is-active');
      current = (current + 1) % legacySlides.length;
      if (legacySlides[current]) legacySlides[current].classList.add('is-active');
    }, 4500);
  }

  const WHO_BG_IMAGES = {
    agency: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1200',
    firm: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1200',
    individual: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=1200'
  };

  const CARD_LABELS = {
    en: {
      category: 'CATEGORY',
      step: 'STEP',
      hover: 'HOVER TO EXPAND',
      active: 'ACTIVE UNIT',
      applyFor: 'Apply as',
      stepPillars: ['PHASE 01 • APPLICATION', 'PHASE 02 • SCREENING', 'PHASE 03 • ONBOARDING'],
      whoPillars: ['PORTFOLIO 01 • AGENTS', 'PORTFOLIO 02 • FIRMS', 'PORTFOLIO 03 • NETWORK']
    },
    fa: {
      category: 'دسته‌بندی',
      step: 'مرحله',
      hover: 'برای مشاهده کامل لمس کنید',
      active: 'بخش فعال',
      applyFor: 'درخواست به‌عنوان',
      stepPillars: ['مرحله ۰۱ • ثبت درخواست', 'مرحله ۰۲ • بررسی و اعتبارسنجی', 'مرحله ۰۳ • عقد قرارداد'],
      whoPillars: ['بخش ۰۱ • آژانس‌ها', 'بخش ۰۲ • شرکت‌ها', 'بخش ۰۳ • شبکه‌سازان']
    },
    ar: {
      category: 'الفئة',
      step: 'الخطوة',
      hover: 'مرر للتوسيع',
      active: 'الوحدة النشطة',
      applyFor: 'تقديم الطلب كـ',
      stepPillars: ['المرحلة ۰۱ • تقديم الطلب', 'المرحلة ۰۲ • التدقيق والمراجعة', 'المرحلة ۰۳ • اتفاقية الشراكة'],
      whoPillars: ['المحفظة ۰۱ • الوكالات', 'المحفظة ۰۲ • الشركات', 'المحفظة ۰۳ • الأفراد']
    },
    zh: {
      category: '类别',
      step: '阶段',
      hover: '悬停展开详情',
      active: '已展开',
      applyFor: '申请身份：',
      stepPillars: ['第一阶段 • 在线申请', '第二阶段 • 审核与背调', '第三阶段 • 签署合作协议'],
      whoPillars: ['领域 01 • 移民与咨询机构', '领域 02 • 专业服务事务所', '领域 03 • 高净值关系网络']
    }
  };

  function overviewSectionHTML() {
    const O = L().partners.overview || I18N.en.partners.overview;
    const bgUrl = getPartnerImgUrl('dubai-office-2.webp');
    const c = O.cards || I18N.en.partners.overview.cards;

    return `
    <!-- ======================================================================= -->
    <!-- SECTION 2: OVERVIEW CARD                                                -->
    <!-- ======================================================================= -->
    <section class="py-20 px-4 sm:px-6 bg-white border-b border-neutral-200/60" id="overview">
        <div class="max-w-7xl mx-auto">
            <div class="relative rounded-3xl overflow-hidden shadow-2xl bg-neutral-900 border border-neutral-800 neon-card-hover group">
                <div class="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-105 opacity-45"
                    style="background-image: url('${bgUrl}');">
                </div>
                <div class="absolute inset-0 bg-gradient-to-r from-[#070e1a]/95 via-[#070e1a]/80 to-[#070e1a]/65"></div>
                <div class="relative z-10 p-8 sm:p-12 md:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                    <div class="lg:col-span-5 text-white space-y-6">
                        <div class="inline-flex items-center space-x-2 rtl:space-x-reverse px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] tracking-[0.2em] font-bold uppercase text-white shadow-sm">
                            <span class="w-5 h-5 rounded-full bg-white/15 border border-white/25 text-white flex items-center justify-center icon-hover-box">
                                <i class="fa-solid fa-handshake text-[9px]"></i>
                            </span>
                            <span data-i18n="partners.overview.badge">${esc(O.badge || 'PARTNERSHIP OVERVIEW')}</span>
                        </div>
                        <h2 class="font-serif text-3xl sm:text-4xl xl:text-5xl font-bold text-white leading-tight">
                            <span data-i18n="partners.overview.title">${esc(O.title || 'Partnership Overview:')}</span> <br />
                            <span class="italic text-[#C5A880] font-serif font-normal" data-i18n="partners.overview.titleHighlight">${esc(O.titleHighlight || 'Sharif Group')}</span>
                        </h2>
                        <p class="text-sm sm:text-base text-neutral-300 font-light leading-relaxed" data-i18n="partners.overview.desc">
                            ${esc(O.desc || '')}
                        </p>
                        <div class="pt-2">
                            <button type="button" data-scroll="apply"
                                class="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#786142] text-white text-xs font-bold uppercase tracking-widest hover:bg-luxury-gold transition duration-300 shadow-xl cursor-pointer">
                                <span data-i18n="partners.overview.cta">${esc(O.cta || 'Apply As Partner')}</span>
                                <i class="fa-solid fa-arrow-right rtl-flip text-xs"></i>
                            </button>
                        </div>
                    </div>
                    <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                        <div class="about-feature-box rounded-2xl p-6 text-white backdrop-blur-md">
                            <div class="inline-flex items-center space-x-2 rtl:space-x-reverse px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold uppercase tracking-[0.2em] text-white mb-4">
                                <span class="feature-icon-pill w-5 h-5 rounded-full bg-white/15 border border-white/25 text-white flex items-center justify-center">
                                    <i class="fa-solid fa-globe text-[9px]"></i>
                                </span>
                                <span data-i18n="partners.overview.cards.network.title">${esc(c.network?.title || 'Global Network')}</span>
                            </div>
                            <p class="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed" data-i18n="partners.overview.cards.network.desc">
                                ${esc(c.network?.desc || '')}
                            </p>
                        </div>
                        <div class="about-feature-box rounded-2xl p-6 text-white backdrop-blur-md">
                            <div class="inline-flex items-center space-x-2 rtl:space-x-reverse px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold uppercase tracking-[0.2em] text-white mb-4">
                                <span class="feature-icon-pill w-5 h-5 rounded-full bg-white/15 border border-white/25 text-white flex items-center justify-center">
                                    <i class="fa-solid fa-shield-halved text-[9px]"></i>
                                </span>
                                <span data-i18n="partners.overview.cards.secure.title">${esc(c.secure?.title || 'Secure Programs')}</span>
                            </div>
                            <p class="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed" data-i18n="partners.overview.cards.secure.desc">
                                ${esc(c.secure?.desc || '')}
                            </p>
                        </div>
                        <div class="about-feature-box rounded-2xl p-6 text-white backdrop-blur-md">
                            <div class="inline-flex items-center space-x-2 rtl:space-x-reverse px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold uppercase tracking-[0.2em] text-white mb-4">
                                <span class="feature-icon-pill w-5 h-5 rounded-full bg-white/15 border border-white/25 text-white flex items-center justify-center">
                                    <i class="fa-solid fa-headset text-[9px]"></i>
                                </span>
                                <span data-i18n="partners.overview.cards.support.title">${esc(c.support?.title || 'Expert Support')}</span>
                            </div>
                            <p class="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed" data-i18n="partners.overview.cards.support.desc">
                                ${esc(c.support?.desc || '')}
                            </p>
                        </div>
                        <div class="about-feature-box rounded-2xl p-6 text-white backdrop-blur-md">
                            <div class="inline-flex items-center space-x-2 rtl:space-x-reverse px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold uppercase tracking-[0.2em] text-white mb-4">
                                <span class="feature-icon-pill w-5 h-5 rounded-full bg-white/15 border border-white/25 text-white flex items-center justify-center">
                                    <i class="fa-solid fa-chart-line text-[9px]"></i>
                                </span>
                                <span data-i18n="partners.overview.cards.commissions.title">${esc(c.commissions?.title || 'High Commissions')}</span>
                            </div>
                            <p class="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed" data-i18n="partners.overview.cards.commissions.desc">
                                ${esc(c.commissions?.desc || '')}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>`;
  }

  function viewPartners() {
    document.title = L().meta.title;
    const H = L().partners.hero || I18N.en.partners.hero;
    const W = L().partners.who || I18N.en.partners.who;
    const ST = L().partners.steps || I18N.en.partners.steps;
    const cards = W.cards || I18N.en.partners.who.cards;
    const s1 = ST.s1 || (ST.items && ST.items[0]) || I18N.en.partners.steps.s1;
    const s2 = ST.s2 || (ST.items && ST.items[1]) || I18N.en.partners.steps.s2;
    const s3 = ST.s3 || (ST.items && ST.items[2]) || I18N.en.partners.steps.s3;
    const hoverHint = W.hoverHint || (CARD_LABELS[lang]?.hover) || 'Hover to Expand';

    return `
    <!-- ======================================================================= -->
    <!-- SECTION 1: HERO                                                         -->
    <!-- ======================================================================= -->
    <section class="relative min-h-[55vh] flex flex-col justify-center items-center text-center px-4 sm:px-6 bg-neutral-950 border-b border-neutral-800 overflow-hidden pt-36 pb-24">
        <div id="partner-hero-slideshow" class="absolute inset-0 z-0 bg-[#0B0F19]">
            <div class="contact-hero-slide absolute inset-0 bg-cover bg-center opacity-100 transition-opacity duration-[1500ms] ease-in-out"
                style="opacity: 1; background-image: url('${getPartnerImgUrl('partner-1.webp')}');"></div>
            <div class="contact-hero-slide absolute inset-0 bg-cover bg-center opacity-0 transition-opacity duration-[1500ms] ease-in-out"
                style="opacity: 0;" data-bg="url('${getPartnerImgUrl('partner-2.webp')}')"></div>
            <div class="contact-hero-slide absolute inset-0 bg-cover bg-center opacity-0 transition-opacity duration-[1500ms] ease-in-out"
                style="opacity: 0;" data-bg="url('${getPartnerImgUrl('partner-3.webp')}')"></div>
            <div class="contact-hero-slide absolute inset-0 bg-cover bg-center opacity-0 transition-opacity duration-[1500ms] ease-in-out"
                style="opacity: 0;" data-bg="url('${getPartnerImgUrl('partner-4.webp')}')"></div>
            <div class="contact-hero-slide absolute inset-0 bg-cover bg-center opacity-0 transition-opacity duration-[1500ms] ease-in-out"
                style="opacity: 0;" data-bg="url('${getPartnerImgUrl('partner-5.webp')}')"></div>
        </div>
        <div class="absolute inset-0 bg-black/45 z-[1]"></div>
        <div class="relative z-10 max-w-4xl mx-auto">
            <span class="inline-flex items-center space-x-2 rtl:space-x-reverse px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] tracking-[0.25em] text-white uppercase font-semibold mb-6 shadow-sm">
                <i class="fa-solid fa-handshake text-xs"></i> <span data-i18n="partners.hero.eyebrow">${esc(H.eyebrow || 'PARTNERSHIP')}</span>
            </span>
            <h1 class="font-serif text-white font-normal tracking-tight drop-shadow-xl text-5xl sm:text-7xl md:text-8xl py-1 sm:py-2">
                <span class="contact-hero-glow font-serif text-5xl sm:text-7xl md:text-8xl cursor-pointer" data-i18n="partners.hero.titleText">${esc(H.titleText || 'Become A Partner')}</span>
            </h1>
            <p class="founder-hero-subtitle mt-6 text-white font-serif font-medium text-base sm:text-2xl md:text-3xl max-w-3xl mx-auto leading-snug tracking-wide drop-shadow-xl" data-i18n="partners.hero.sub">
                ${esc(H.sub || '')}
            </p>
            <p class="founder-hero-desc mt-4 text-white/95 font-light text-xs sm:text-base max-w-2xl mx-auto leading-relaxed drop-shadow-lg" data-i18n="partners.hero.lede">
                ${esc(H.lede || '')}
            </p>
            <div class="mt-8">
                <button type="button" data-scroll="apply" id="partnerApplyBtn"
                    class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-neutral-900/85 border border-luxury-gold/50 text-luxury-gold text-[11px] font-bold uppercase tracking-[0.22em] hover:bg-luxury-gold hover:text-neutral-950 transition-all duration-300 shadow-lg cursor-pointer">
                    <span data-i18n="partners.hero.apply">${esc(H.apply || 'Apply Now')}</span> <i class="fa-solid fa-arrow-down text-[10px]"></i>
                </button>
            </div>
        </div>
    </section>

    ${overviewSectionHTML()}

    <!-- ======================================================================= -->
    <!-- SECTION 3: WHO WE WORK WITH                                             -->
    <!-- ======================================================================= -->
    <section class="py-24 px-6 bg-[#050B14] border-b border-neutral-800" id="who">
        <div class="max-w-7xl mx-auto">
            <div class="text-center max-w-3xl mx-auto mb-16 space-y-4">
                <span class="inline-flex items-center space-x-2 rtl:space-x-reverse px-4 py-1.5 rounded-full bg-white/5 border border-white/15 text-[10px] tracking-[0.25em] uppercase text-[#C5A880] font-bold">
                    <i class="fa-solid fa-users-gear text-xs"></i> <span data-i18n="partners.who.badge">${esc(W.badge || 'SHARIF GROUP PARTNERS')}</span>
                </span>
                <h2 class="font-serif text-3xl md:text-5xl font-bold text-white leading-tight">
                    <span data-i18n="partners.who.titleLead">${esc(W.titleLead || 'Who We')}</span> <span class="italic text-[#C5A880] font-serif font-normal" data-i18n="partners.who.titleAccent">${esc(W.titleAccent || 'Work With')}</span>
                </h2>
                <div class="w-16 h-[2px] bg-[#C5A880] mx-auto opacity-80"></div>
                <p class="text-neutral-400 font-light text-sm md:text-base max-w-2xl mx-auto leading-relaxed" data-i18n="partners.who.intro">
                    ${esc(W.intro || '')}
                </p>
            </div>

            <div class="space-y-4 max-w-5xl mx-auto" id="who-accordion-container">
                ${[
                  { id: 1, key: 'agency', icon: 'fa-building-columns', bg: WHO_BG_IMAGES.agency, data: cards.agency },
                  { id: 2, key: 'firm', icon: 'fa-briefcase', bg: WHO_BG_IMAGES.firm, data: cards.firm },
                  { id: 3, key: 'individual', icon: 'fa-user-tie', bg: WHO_BG_IMAGES.individual, data: cards.individual }
                ].map(item => `
                <div class="group relative rounded-2xl border border-white/10 overflow-hidden cursor-pointer transition-all duration-500 bg-neutral-900/40 hover:border-luxury-gold/60 hover:bg-neutral-900/75 shadow-lg partner-accordion-card"
                    id="partner-scope-${item.id}" data-scope="${item.id}" data-partner-type="${item.key}">
                    <div class="service-bg-img absolute inset-0 bg-cover bg-center opacity-30 transition-all duration-700"
                        style="background-image: url('${item.bg}');"></div>
                    <div class="absolute inset-0 bg-gradient-to-r from-[#050B14]/98 via-[#050B14]/85 to-[#050B14]/55"></div>
                    <div class="relative z-10 p-6 sm:p-8 flex flex-col">
                        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div class="flex items-center space-x-5 rtl:space-x-reverse">
                                <div class="service-icon-box w-12 h-12 rounded-xl bg-white/5 border border-white/10 text-neutral-400 flex items-center justify-center text-xl shrink-0 transition-all duration-500">
                                    <i class="fa-solid ${item.icon} transition-transform duration-500"></i>
                                </div>
                                <div>
                                    <span class="text-[10px] font-bold tracking-[0.2em] uppercase text-luxury-gold block mb-1"
                                        data-i18n="partners.who.cards.${item.key}.pillar">${esc(item.data.pillar)}</span>
                                    <h3 class="font-serif italic font-normal text-xl sm:text-3xl text-white tracking-wide leading-tight"
                                        data-i18n="partners.who.cards.${item.key}.t">${esc(item.data.t)}</h3>
                                </div>
                            </div>
                            <span class="service-view-badge text-[10px] font-bold uppercase tracking-widest text-neutral-400 border border-white/15 px-3 py-1 rounded-full shrink-0 transition-all duration-300"
                                data-i18n="partners.who.hoverHint">${esc(hoverHint)}</span>
                        </div>
                        <div class="service-details grid transition-all duration-500 ease-out" style="grid-template-rows: 0fr; opacity: 0; margin-top: 0;">
                            <div class="overflow-hidden border-t border-white/10 pt-5 text-xs sm:text-sm text-neutral-300 font-light leading-relaxed space-y-3">
                                <p data-i18n="partners.who.cards.${item.key}.p1">${esc(item.data.p1)}</p>
                                <p data-i18n="partners.who.cards.${item.key}.p2">${esc(item.data.p2)}</p>
                                <div class="pt-2">
                                    <button type="button" data-scroll="apply" data-type="${item.key}"
                                        class="px-5 py-2.5 rounded-full bg-luxury-gold text-white text-[11px] font-bold uppercase tracking-wider hover:bg-luxury-goldhover transition-all shadow-md inline-flex items-center gap-2 cursor-pointer">
                                        <span data-i18n="partners.who.cards.${item.key}.applyCta">${esc(item.data.applyCta)}</span>
                                        <i class="fa-solid fa-arrow-right rtl-flip text-[10px]"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>`).join('')}
            </div>
        </div>
    </section>

    <!-- ======================================================================= -->
    <!-- SECTION 4: PARTNERSHIP TIMELINE                                         -->
    <!-- ======================================================================= -->
    <section class="py-24 px-6 bg-[#FAF6EE] relative overflow-hidden border-b border-neutral-200/60 scroll-mt-36" id="sec-timeline">
        <div class="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-10 pointer-events-none z-0"
            style="background-image: url('/assets/images/World_map_-_low_resolution.svg'); background-size: 95% auto;"></div>
        <div class="absolute inset-0 bg-gradient-to-b from-[#FAF6EE]/92 via-transparent to-[#FAF6EE]/98 pointer-events-none z-0"></div>
        <div class="max-w-6xl mx-auto relative z-10">
            <div class="text-center max-w-3xl mx-auto mb-16 space-y-4">
                <span class="inline-flex items-center space-x-2 rtl:space-x-reverse px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200/80 text-[10px] tracking-[0.25em] uppercase text-[#786142] font-bold shadow-sm">
                    <i class="fa-regular fa-clock"></i> <span data-i18n="partners.steps.timelineBadge">${esc(ST.timelineBadge || 'TIMELINE')}</span>
                </span>
                <h2 class="font-serif text-3xl md:text-5xl font-bold text-neutral-900 leading-tight">
                    <span data-i18n="partners.steps.timelineLead">${esc(ST.timelineLead || 'Partnership')}</span> <span class="italic text-[#786142] font-serif font-normal" data-i18n="partners.steps.timelineAccent">${esc(ST.timelineAccent || 'Roadmap & Steps')}</span>
                </h2>
                <div class="w-16 h-[2px] bg-[#C5A880] mx-auto opacity-80"></div>
                <p class="text-neutral-600 font-light text-sm md:text-base max-w-2xl mx-auto leading-relaxed" data-i18n="partners.steps.timelineDesc">
                    ${esc(ST.timelineDesc || '')}
                </p>
            </div>
            <div class="relative mt-24" id="timeline-track">
                <div class="absolute top-0 left-1/2 -translate-x-1/2 flex justify-center w-24 pointer-events-none z-20" id="central-passport-node" style="top: 0px;">
                    <div class="w-16 h-16 rounded-full bg-white text-[#786142] border-4 border-luxury-gold shadow-xl flex items-center justify-center relative ring-4 ring-[#C5A880]/20">
                        <i class="fa-solid fa-handshake text-2xl animate-pulse"></i>
                        <div class="absolute -bottom-1.5 w-3 h-3 rounded-full bg-luxury-gold animate-ping"></div>
                    </div>
                </div>
                <div class="hidden sm:block absolute left-1/2 -translate-x-1/2 top-0 w-1.5 bg-gradient-to-b from-amber-300 via-luxury-gold to-emerald-400 rounded-full z-0 shadow-sm opacity-90" id="timeline-central-line" style="height: 0px;"></div>
                <div class="sm:hidden absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-0.5 bg-neutral-200 z-0"></div>
                <div class="space-y-16 sm:space-y-24 pt-16 sm:pt-20">
                    <!-- Step 1 -->
                    <div class="relative grid grid-cols-12 items-center gap-2 sm:gap-6 md:gap-12 timeline-step" data-step="1">
                        <div class="col-span-5 md:text-right order-1">
                            <span class="text-[9px] sm:text-xs font-bold tracking-widest uppercase text-[#786142] block mb-0.5 sm:mb-1" data-i18n="partners.steps.s1.phaseFull">${esc(s1.phaseFull || 'PHASE 01 • DAY 1')}</span>
                            <h4 class="font-serif font-bold text-sm sm:text-2xl text-neutral-900 leading-tight" data-i18n="partners.steps.s1.t">${esc(s1.t)}</h4>
                            <p class="text-[10px] sm:text-xs text-neutral-600 font-light mt-1 sm:mt-2 leading-tight sm:leading-relaxed" data-i18n="partners.steps.s1.d">${esc(s1.d)}</p>
                        </div>
                        <div class="col-span-2 flex justify-center relative z-10 order-2">
                            <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-neutral-200 border-4 border-white text-neutral-600 font-serif font-bold flex items-center justify-center shadow-lg transition-all duration-300 step-badge text-sm sm:text-base">${n(1)}</div>
                        </div>
                        <div class="col-span-5 md:text-left order-3">
                            <div class="inline-block bg-white/95 border border-neutral-200 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 shadow-sm w-full">
                                <p class="text-[9px] sm:text-xs text-neutral-700 font-medium leading-tight sm:leading-relaxed" data-i18n="partners.steps.s1.note">${esc(s1.note)}</p>
                            </div>
                        </div>
                    </div>
                    <!-- Step 2 -->
                    <div class="relative grid grid-cols-12 items-center gap-2 sm:gap-6 md:gap-12 timeline-step" data-step="2">
                        <div class="col-span-5 md:text-right order-1">
                            <div class="inline-block bg-white/95 border border-neutral-200 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 shadow-sm w-full">
                                <p class="text-[9px] sm:text-xs text-neutral-700 font-medium leading-tight sm:leading-relaxed" data-i18n="partners.steps.s2.note">${esc(s2.note)}</p>
                            </div>
                        </div>
                        <div class="col-span-2 flex justify-center relative z-10 order-2">
                            <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-neutral-200 border-4 border-white text-neutral-600 font-serif font-bold flex items-center justify-center shadow-lg transition-all duration-300 step-badge text-sm sm:text-base">${n(2)}</div>
                        </div>
                        <div class="col-span-5 md:text-left order-3">
                            <span class="text-[9px] sm:text-xs font-bold tracking-widest uppercase text-[#786142] block mb-0.5 sm:mb-1" data-i18n="partners.steps.s2.phaseFull">${esc(s2.phaseFull || 'PHASE 02 • DAYS 2-3')}</span>
                            <h4 class="font-serif font-bold text-sm sm:text-2xl text-neutral-900 leading-tight" data-i18n="partners.steps.s2.t">${esc(s2.t)}</h4>
                            <p class="text-[10px] sm:text-xs text-neutral-600 font-light mt-1 sm:mt-2 leading-tight sm:leading-relaxed" data-i18n="partners.steps.s2.d">${esc(s2.d)}</p>
                        </div>
                    </div>
                    <!-- Step 3 -->
                    <div class="relative grid grid-cols-12 items-center gap-2 sm:gap-6 md:gap-12 timeline-step" data-step="3">
                        <div class="col-span-5 md:text-right order-1">
                            <span class="text-[9px] sm:text-xs font-bold tracking-widest uppercase text-[#786142] block mb-0.5 sm:mb-1" data-i18n="partners.steps.s3.phaseFull">${esc(s3.phaseFull || 'PHASE 03 • DAY 4')}</span>
                            <h4 class="font-serif font-bold text-sm sm:text-2xl text-neutral-900 leading-tight" data-i18n="partners.steps.s3.t">${esc(s3.t)}</h4>
                            <p class="text-[10px] sm:text-xs text-neutral-600 font-light mt-1 sm:mt-2 leading-tight sm:leading-relaxed" data-i18n="partners.steps.s3.d">${esc(s3.d)}</p>
                        </div>
                        <div class="col-span-2 flex justify-center relative z-10 order-2">
                            <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-neutral-200 border-4 border-white text-neutral-600 font-serif font-bold flex items-center justify-center shadow-lg transition-all duration-300 step-badge text-sm sm:text-base">${n(3)}</div>
                        </div>
                        <div class="col-span-5 md:text-left order-3">
                            <div class="inline-block bg-white/95 border border-neutral-200 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 shadow-sm w-full">
                                <p class="text-[9px] sm:text-xs text-neutral-700 font-medium leading-tight sm:leading-relaxed" data-i18n="partners.steps.s3.note">${esc(s3.note)}</p>
                            </div>
                        </div>
                    </div>
                    <!-- Step 4: Checkmark -->
                    <div class="relative grid grid-cols-12 items-start gap-2 sm:gap-6 md:gap-12 timeline-step" data-step="4">
                        <div class="col-span-12 flex flex-col items-center justify-center text-center relative z-10 space-y-4">
                            <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-neutral-200 border-4 border-white text-neutral-600 font-serif font-bold flex items-center justify-center shadow-xl transition-all duration-300 step-badge text-base sm:text-xl">✓</div>
                            <div class="bg-white/95 border border-neutral-200 rounded-2xl p-6 sm:p-8 shadow-md max-w-xl mx-auto space-y-3 mt-4">
                                <span class="text-[10px] sm:text-xs font-bold tracking-widest uppercase text-neutral-500 block transition-colors duration-300" id="congrats-label" data-i18n="partners.steps.congrats">${esc(ST.congrats || '')}</span>
                                <h4 class="font-serif text-lg sm:text-3xl font-bold text-neutral-900" data-i18n="partners.steps.congratsTitle">${esc(ST.congratsTitle || '')}</h4>
                                <p class="text-xs sm:text-sm text-neutral-600 font-light max-w-lg mx-auto" data-i18n="partners.steps.congratsDesc">${esc(ST.congratsDesc || '')}</p>
                                <div class="pt-3">
                                    <button type="button" data-scroll="apply" class="inline-flex items-center gap-2 px-7 py-3 bg-[#786142] hover:bg-neutral-900 text-white text-xs uppercase tracking-widest font-bold rounded-xl transition duration-300 shadow-md cursor-pointer">
                                        <span data-i18n="partners.hero.apply">${esc(H.apply || 'Apply Now')}</span> <i class="fa-solid fa-arrow-down text-[10px]"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    ${formHTML()}`;
  }

  function formHTML() {
    const F = k => esc(t('form.' + k) || '');
    const prefEn = lang === 'en' ? ' selected' : '';
    const prefAr = lang === 'ar' ? ' selected' : '';
    const prefFa = lang === 'fa' ? ' selected' : '';
    const prefZh = lang === 'zh' ? ' selected' : '';
    const optLabel = esc(t('common.optional') || 'optional');

    return `
    <!-- ======================================================================= -->
    <!-- SECTION 5: PARTNER APPLICATION FORM                                     -->
    <!-- ======================================================================= -->
    <section class="py-24 px-6 bg-[#FAF6EE] relative overflow-hidden border-t border-neutral-200/80 scroll-mt-24 text-neutral-900" id="apply">
        <div class="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-10 pointer-events-none z-0"
            style="background-image: url('/assets/images/World_map_-_low_resolution.svg'); background-size: 95% auto;"></div>
        <div class="max-w-5xl mx-auto relative z-10">
            <div class="text-center max-w-3xl mx-auto mb-14 space-y-3">
                <span class="inline-flex items-center space-x-2 rtl:space-x-reverse px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200/80 text-[10px] tracking-[0.25em] uppercase text-[#786142] font-bold shadow-sm">
                    <i class="fa-solid fa-file-signature text-xs"></i> <span data-i18n="partners.form.badge">${F('badge') || 'APPLY NOW'}</span>
                </span>
                <h2 class="font-serif text-3xl md:text-5xl font-bold text-neutral-900 leading-tight">
                    <span data-i18n="partners.form.titleLead">${F('titleLead') || 'Partnership'}</span> <span class="italic text-[#786142] font-serif font-normal" data-i18n="partners.form.titleAccent">${F('titleAccent') || 'Application'}</span>
                </h2>
                <div class="w-16 h-[2px] bg-[#C5A880] mx-auto opacity-80"></div>
                <p class="text-neutral-600 font-light text-sm md:text-base max-w-2xl mx-auto leading-relaxed" data-i18n="partners.form.sub">
                    ${F('sub')}
                </p>
            </div>

            <form class="space-y-6 max-w-5xl mx-auto" id="partnerForm" method="post" action="javascript:void(0)" novalidate>
                <div id="partner-form-alert" role="alert"
                    class="hidden text-xs text-red-700 font-bold text-center bg-red-50 p-3.5 rounded-xl border border-red-200 shadow-sm">
                    <span data-i18n="partners.form.alert">${F('alert')}</span>
                </div>

                <!-- Row 1 -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div class="field">
                        <label class="block text-[10px] uppercase tracking-wider text-neutral-700 font-bold mb-1.5" for="f-name">
                            <span data-i18n="partners.form.name">${F('name')}</span> <span class="text-red-500">*</span>
                        </label>
                        <input id="f-name" name="fullName" autocomplete="name"
                            class="w-full bg-white/95 border border-neutral-300 rounded-xl px-4 py-3 text-xs text-neutral-900 focus:outline-none focus:border-[#786142] transition shadow-sm"
                            placeholder="${F('namePh')}" maxlength="80" required type="text" />
                        <span class="field-error hidden text-[10px] text-red-600 font-medium mt-1 block"><span data-i18n="partners.form.errName">${F('errName')}</span></span>
                    </div>
                    <div class="field">
                        <label class="block text-[10px] uppercase tracking-wider text-neutral-700 font-bold mb-1.5" for="f-email">
                            <span data-i18n="partners.form.email">${F('email')}</span> <span class="text-red-500">*</span>
                        </label>
                        <input id="f-email" name="email" autocomplete="email"
                            class="w-full bg-white/95 border border-neutral-300 rounded-xl px-4 py-3 text-xs text-neutral-900 focus:outline-none focus:border-[#786142] transition shadow-sm"
                            placeholder="${F('emailPh')}" required type="email" dir="ltr" />
                        <span class="field-error hidden text-[10px] text-red-600 font-medium mt-1 block"><span data-i18n="partners.form.errEmail">${F('errEmail')}</span></span>
                    </div>
                    <div class="field">
                        <label class="block text-[10px] uppercase tracking-wider text-neutral-700 font-bold mb-1.5" for="f-phone">
                            <span data-i18n="partners.form.wa">${F('wa')}</span> <span class="text-red-500">*</span>
                        </label>
                        <div class="flex" dir="ltr">
                            <div class="custom-select-wrapper w-32 overflow-visible shrink-0" id="partner-dial-wrapper">
                                <button type="button" id="partner-dial-btn" aria-haspopup="listbox" aria-expanded="false"
                                    class="w-full bg-white/95 border border-neutral-300 rounded-l-xl px-2.5 py-3 text-left text-xs text-neutral-900 focus:outline-none flex justify-between items-center whitespace-nowrap shadow-sm cursor-pointer">
                                    <span class="selected-country-span">🇦🇪 +971</span>
                                    <i class="fa-solid fa-chevron-down text-[8px] text-neutral-500 ml-1"></i>
                                </button>
                                <div class="custom-select-dropdown p-2 bg-white border border-neutral-300 shadow-xl" id="partner-dial-dropdown">
                                    <input type="text" id="partner-dial-search"
                                        class="w-full p-2 mb-2 bg-neutral-50 border border-neutral-200 rounded-lg text-xs text-neutral-900 focus:outline-none"
                                        placeholder="${F('dialSearchPh')}" autocomplete="off" />
                                    <div class="partner-dial-list max-h-40 overflow-y-auto" id="partner-dial-list"></div>
                                </div>
                            </div>
                            <input type="hidden" name="dialCode" id="f-dial" class="dial-code-hidden-value" value="+971" />
                            <input id="f-phone" name="phone" autocomplete="tel-national"
                                class="w-full bg-white/95 border-y border-r border-neutral-300 rounded-r-xl px-3 py-3 text-xs text-neutral-900 focus:outline-none focus:border-[#786142] transition shadow-sm"
                                placeholder="${F('waPh')}" required type="tel" dir="ltr" />
                        </div>
                        <span class="field-error hidden text-[10px] text-red-600 font-medium mt-1 block"><span data-i18n="partners.form.errPhone">${F('errPhone')}</span></span>
                    </div>
                </div>

                <!-- Row 2 -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div id="company-field" class="field">
                        <label class="block text-[10px] uppercase tracking-wider text-neutral-700 font-bold mb-1.5" for="f-company">
                            <span data-i18n="partners.form.company">${F('company')}</span> <span id="company-req-star" class="req text-red-500">*</span>
                        </label>
                        <input id="f-company" name="company" autocomplete="organization"
                            class="w-full bg-white/95 border border-neutral-300 rounded-xl px-4 py-3 text-xs text-neutral-900 focus:outline-none focus:border-[#786142] transition shadow-sm"
                            placeholder="${F('companyPh')}" maxlength="120" type="text" />
                        <span class="text-[10px] text-neutral-500 mt-1 block font-light" data-i18n="partners.form.companyHint">${F('companyHint')}</span>
                        <span class="field-error hidden text-[10px] text-red-600 font-medium mt-1 block"><span data-i18n="partners.form.errCompany">${F('errCompany')}</span></span>
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase tracking-wider text-neutral-700 font-bold mb-1.5" for="f-job">
                            <span data-i18n="partners.form.jobTitle">${F('jobTitle')}</span>
                        </label>
                        <input id="f-job" name="job_title"
                            class="w-full bg-white/95 border border-neutral-300 rounded-xl px-4 py-3 text-xs text-neutral-900 focus:outline-none focus:border-[#786142] transition shadow-sm"
                            placeholder="${F('jobTitlePh')}" maxlength="80" type="text" />
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase tracking-wider text-neutral-700 font-bold mb-1.5" for="f-web">
                            <span data-i18n="partners.form.website">${F('website')}</span>
                        </label>
                        <input id="f-web" name="website"
                            class="w-full bg-white/95 border border-neutral-300 rounded-xl px-4 py-3 text-xs text-neutral-900 focus:outline-none focus:border-[#786142] transition shadow-sm"
                            placeholder="https://linkedin.com/in/yourprofile" maxlength="120" type="text" dir="ltr" />
                    </div>
                </div>

                <!-- Row 3 -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div class="field">
                        <label class="block text-[10px] uppercase tracking-wider text-neutral-700 font-bold mb-1.5" for="f-country">
                            <span data-i18n="partners.form.country">${F('country')}</span> <span class="text-red-500">*</span>
                        </label>
                        <input id="f-country" name="country" autocomplete="country-name"
                            class="w-full bg-white/95 border border-neutral-300 rounded-xl px-4 py-3 text-xs text-neutral-900 focus:outline-none focus:border-[#786142] transition shadow-sm"
                            placeholder="${F('countryPh')}" maxlength="60" required type="text" />
                        <span class="field-error hidden text-[10px] text-red-600 font-medium mt-1 block"><span data-i18n="partners.form.errCountry">${F('errCountry')}</span></span>
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase tracking-wider text-neutral-700 font-bold mb-1.5" for="f-city">
                            <span data-i18n="partners.form.city">${F('city')}</span>
                        </label>
                        <input id="f-city" name="city"
                            class="w-full bg-white/95 border border-neutral-300 rounded-xl px-4 py-3 text-xs text-neutral-900 focus:outline-none focus:border-[#786142] transition shadow-sm"
                            placeholder="${F('cityPh')}" maxlength="60" type="text" />
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase tracking-wider text-neutral-700 font-bold mb-1.5" for="f-preflang">
                            <span data-i18n="partners.form.prefLang">${F('prefLang')}</span>
                        </label>
                        <select id="f-preflang" name="preferredLanguage"
                            class="w-full bg-white/95 border border-neutral-300 rounded-xl px-4 py-3 text-xs text-neutral-900 focus:outline-none focus:border-[#786142] transition shadow-sm">
                            <option value="english"${prefEn}>${F('langEnglish')}</option>
                            <option value="arabic"${prefAr}>${F('langArabic')}</option>
                            <option value="farsi"${prefFa}>${F('langFarsi')}</option>
                            <option value="russian">${F('langRussian')}</option>
                            <option value="french">${F('langFrench')}</option>
                            <option value="hindi">${F('langHindi')}</option>
                            <option value="spanish">${F('langSpanish')}</option>
                            <option value="chinese"${prefZh}>${F('langChinese')}</option>
                        </select>
                    </div>
                </div>

                <!-- Row 4 -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label class="block text-[10px] uppercase tracking-wider text-neutral-700 font-bold mb-1.5" for="f-programmes">
                            <span data-i18n="partners.form.programmes">${F('programmes')}</span>
                        </label>
                        <select id="f-programmes" name="programmes"
                            class="w-full bg-white/95 border border-neutral-300 rounded-xl px-4 py-3 text-xs text-neutral-900 focus:outline-none focus:border-[#786142] transition shadow-sm">
                            <option value="all" selected>${F('programmesOptAll')}</option>
                            <option value="cbi">${F('programmesOptCbi')}</option>
                            <option value="rbi">${F('programmesOptRbi')}</option>
                            <option value="realestate">${F('programmesOptRealEstate')}</option>
                            <option value="education">${F('programmesOptEducation')}</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase tracking-wider text-neutral-700 font-bold mb-1.5" for="f-referrals">
                            <span data-i18n="partners.form.referrals">${F('referrals')}</span>
                        </label>
                        <select id="f-referrals" name="referrals_per_year"
                            class="w-full bg-white/95 border border-neutral-300 rounded-xl px-4 py-3 text-xs text-neutral-900 focus:outline-none focus:border-[#786142] transition shadow-sm">
                            <option value="1-5">${F('referralsOpt1')}</option>
                            <option value="5-15" selected>${F('referralsOpt2')}</option>
                            <option value="15-30">${F('referralsOpt3')}</option>
                            <option value="30+">${F('referralsOpt4')}</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-[10px] uppercase tracking-wider text-neutral-700 font-bold mb-1.5" for="f-heard">
                            <span data-i18n="partners.form.heardFrom">${F('heardFrom')}</span>
                        </label>
                        <select id="f-heard" name="heard_from"
                            class="w-full bg-white/95 border border-neutral-300 rounded-xl px-4 py-3 text-xs text-neutral-900 focus:outline-none focus:border-[#786142] transition shadow-sm">
                            <option value="search">${F('heardOptSearch')}</option>
                            <option value="social" selected>${F('heardOptSocial')}</option>
                            <option value="referral">${F('heardOptReferral')}</option>
                            <option value="event">${F('heardOptEvent')}</option>
                            <option value="other">${F('heardOptOther')}</option>
                        </select>
                    </div>
                </div>

                <!-- Row 5 -->
                <div id="f-type-wrap" class="field space-y-2">
                    <label class="block text-[10px] uppercase tracking-wider text-neutral-700 font-bold">
                        <span data-i18n="partners.form.type">${F('type')}</span> <span class="text-red-500">*</span>
                    </label>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <label class="cursor-pointer block">
                            <input type="radio" name="partner_type" value="agency" class="sr-only partner-type-radio" />
                            <div class="partner-type-box bg-white/95 border border-neutral-300 hover:border-[#786142] rounded-xl p-4 flex items-center gap-3.5 transition-all duration-300 shadow-sm">
                                <div class="partner-type-icon w-10 h-10 rounded-lg bg-luxury-gold/15 border border-luxury-gold/30 text-[#786142] flex items-center justify-center text-sm shrink-0 transition-colors">
                                    <i class="fa-solid fa-building-columns"></i>
                                </div>
                                <span class="text-xs font-bold text-neutral-900" data-i18n="partners.form.types.agency">${esc(t('form.types.agency'))}</span>
                            </div>
                        </label>
                        <label class="cursor-pointer block">
                            <input type="radio" name="partner_type" value="firm" class="sr-only partner-type-radio" />
                            <div class="partner-type-box bg-white/95 border border-neutral-300 hover:border-[#786142] rounded-xl p-4 flex items-center gap-3.5 transition-all duration-300 shadow-sm">
                                <div class="partner-type-icon w-10 h-10 rounded-lg bg-luxury-gold/15 border border-luxury-gold/30 text-[#786142] flex items-center justify-center text-sm shrink-0 transition-colors">
                                    <i class="fa-solid fa-briefcase"></i>
                                </div>
                                <span class="text-xs font-bold text-neutral-900" data-i18n="partners.form.types.firm">${esc(t('form.types.firm'))}</span>
                            </div>
                        </label>
                        <label class="cursor-pointer block">
                            <input type="radio" name="partner_type" value="individual" class="sr-only partner-type-radio" />
                            <div class="partner-type-box bg-white/95 border border-neutral-300 hover:border-[#786142] rounded-xl p-4 flex items-center gap-3.5 transition-all duration-300 shadow-sm">
                                <div class="partner-type-icon w-10 h-10 rounded-lg bg-luxury-gold/15 border border-luxury-gold/30 text-[#786142] flex items-center justify-center text-sm shrink-0 transition-colors">
                                    <i class="fa-solid fa-user-tie"></i>
                                </div>
                                <span class="text-xs font-bold text-neutral-900" data-i18n="partners.form.types.individual">${esc(t('form.types.individual'))}</span>
                            </div>
                        </label>
                    </div>
                    <span class="field-error hidden text-[10px] text-red-600 font-medium mt-1 block"><span data-i18n="partners.form.errType">${F('errType')}</span></span>
                </div>

                <!-- Row 6 -->
                <div>
                    <label class="block text-[10px] uppercase tracking-wider text-neutral-700 font-bold mb-1.5" for="f-msg">
                        <span data-i18n="partners.form.message">${F('message')}</span>
                        <span class="font-normal text-neutral-500 normal-case ml-1">(<span data-i18n="partners.common.optional">${optLabel}</span>)</span>
                    </label>
                    <textarea id="f-msg" name="message" maxlength="1000" rows="3"
                        class="w-full bg-white/95 border border-neutral-300 rounded-xl p-4 text-xs text-neutral-900 focus:outline-none focus:border-[#786142] transition shadow-sm"
                        placeholder="${F('messagePh')}"></textarea>
                </div>

                <!-- Honeypot -->
                <div class="hidden" aria-hidden="true">
                    <label>Company Website<input name="hp_url" tabindex="-1" autocomplete="off" /></label>
                </div>

                <!-- Row 7 -->
                <div id="consent-field" class="field space-y-2 pt-2 border-t border-neutral-300/60">
                    <label class="flex items-start space-x-3 rtl:space-x-reverse cursor-pointer">
                        <input id="f-consent" name="consent" value="yes" required type="checkbox"
                            class="mt-0.5 rounded border-neutral-300 text-[#786142] focus:ring-[#786142]" />
                        <span class="text-xs text-neutral-600 font-light leading-relaxed">
                            <span data-i18n="partners.form.consentBefore">${F('consentBefore')}</span>
                            <a href="${SITE + prefix()}privacypolicy/" class="text-[#786142] underline font-bold" data-i18n="partners.form.privacyLinkText">${F('privacyLinkText')}</a>${lang === 'zh' ? '。' : '.'}
                            <span class="text-red-500">*</span>
                        </span>
                    </label>
                    <span class="field-error hidden text-[10px] text-red-600 font-medium block"><span data-i18n="partners.form.errConsent">${F('errConsent')}</span></span>
                </div>

                <!-- Row 8 -->
                <div class="pt-2 text-center">
                    <button type="submit"
                        class="px-12 py-4 bg-[#786142] text-white text-xs uppercase tracking-widest font-bold hover:bg-neutral-900 transition duration-300 rounded-xl shadow-lg cursor-pointer">
                        <span data-i18n="partners.form.submit">${F('submit')}</span> <span class="rtl-flip inline-block" aria-hidden="true">→</span>
                    </button>
                </div>

                <p class="text-center text-xs text-neutral-500 font-light flex items-center justify-center gap-2 pt-1">
                    <i class="fa-solid fa-shield-halved text-[#786142]"></i>
                    <span data-i18n="partners.form.footerNote">${F('footerNote')}</span>
                </p>

                <div id="partner-form-success"
                    class="hidden text-xs text-green-700 font-bold text-center mt-3 bg-green-50 p-4 rounded-xl border border-green-200 shadow-sm">
                    <span data-i18n="partners.form.successMsg">${F('successMsg')}</span>
                </div>
            </form>
        </div>
    </section>`;
  }

  const toLatin = s => String(s || '').replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));

  function bindForm(preType) {
    const form = $('#partnerForm'); if (!form) return;
    if (form.dataset.bound === '1') {
      if (preType) {
        const r = form.querySelector(`input[name="partner_type"][value="${preType}"]`);
        if (r) { r.checked = true; r.dispatchEvent(new Event('change')); }
      }
      return;
    }
    form.dataset.bound = '1';

    // Initialize searchable country dropdown with all 195 nations
    const dialBtn = $('#partner-dial-btn', form);
    const dialDropdown = $('#partner-dial-dropdown', form);
    const dialSearch = $('#partner-dial-search', form);
    const dialList = $('#partner-dial-list', form);
    const dialHidden = $('#f-dial', form);

    if (dialList && Array.isArray(COUNTRY_CODES)) {
      const countryListSource = (Array.isArray(window.DEFAULT_COUNTRY_CODES) && window.DEFAULT_COUNTRY_CODES.length)
        ? window.DEFAULT_COUNTRY_CODES
        : COUNTRY_CODES;
      const normSearch = (typeof window.normalizeSearchText === 'function')
        ? window.normalizeSearchText
        : s => String(s || '').toLowerCase();

      dialList.innerHTML = countryListSource.map(c => {
        const aliases = Array.isArray(c.aliases) ? c.aliases : [];
        const localized = (typeof window.sgTranslateCountry === 'function')
          ? window.sgTranslateCountry(c.name, lang)
          : '';
        const allLangNames = (window.SG_COUNTRIES_I18N && window.SG_COUNTRIES_I18N[c.name])
          ? Object.values(window.SG_COUNTRIES_I18N[c.name])
          : [];
        let displayName = localized && lang !== 'en' ? localized : c.name;
        if (!localized && lang !== 'en') {
          if (lang === 'fa' && aliases[0]) displayName = aliases[0];
          else if (lang === 'ar' && aliases[1]) displayName = aliases[1];
          else if (lang === 'zh' && aliases[2]) displayName = aliases[2];
        }
        const searchIndex = normSearch([c.name, localized, c.code, c.code.replace('+', ''), ...aliases, ...allLangNames].filter(Boolean).join(' '));
        return `
        <div class="country-item" data-code="${c.code}" data-flag="${c.flag}" data-name="${esc(c.name.toLowerCase())}" data-search="${esc(searchIndex)}">
          <span>${c.flag}</span>
          <span class="country-code">${c.code}</span>
          <span class="country-name">${esc(displayName)}</span>
        </div>`;
      }).join('');

      $$('.country-item', dialList).forEach(item => {
        item.addEventListener('click', e => {
          e.stopPropagation();
          const code = item.dataset.code;
          const flag = item.dataset.flag;
          if (dialBtn) {
            const span = $('.selected-country-span', dialBtn);
            if (span) span.textContent = `${flag} ${code}`;
          }
          if (dialHidden) {
            dialHidden.value = code;
          }
          if (dialDropdown) {
            dialDropdown.classList.remove('active');
          }
        });
      });
    }

    if (dialBtn && dialDropdown) {
      dialBtn.addEventListener('click', e => {
        e.stopPropagation();
        const isOpen = dialDropdown.classList.toggle('active');
        dialBtn.setAttribute('aria-expanded', String(isOpen));
        if (isOpen && dialSearch) {
          dialSearch.value = '';
          $$('.country-item', dialList).forEach(it => it.style.display = 'flex');
          setTimeout(() => dialSearch.focus(), 50);
        }
      });
    }

    if (dialSearch && dialList) {
      const normSearch = (typeof window.normalizeSearchText === 'function')
        ? window.normalizeSearchText
        : s => String(s || '').toLowerCase();
      dialSearch.addEventListener('input', () => {
        const rawQ = dialSearch.value.trim();
        const q = normSearch(rawQ);
        $$('.country-item', dialList).forEach(it => {
          const idx = it.dataset.search || it.dataset.name || '';
          const match = !rawQ || idx.includes(q) || (it.dataset.code || '').includes(rawQ);
          it.style.display = match ? 'flex' : 'none';
        });
      });
      dialSearch.addEventListener('click', e => e.stopPropagation());
    }

    document.addEventListener('click', e => {
      if (dialDropdown && !e.target.closest('#partner-dial-wrapper')) {
        dialDropdown.classList.remove('active');
        if (dialBtn) dialBtn.setAttribute('aria-expanded', 'false');
      }
    });
    const syncCompany = () => {
      const tp = (form.querySelector('input[name="partner_type"]:checked') || {}).value;
      const cf = $('#company-field');
      const compInput = $('#f-company');
      const reqStar = $('#company-req-star');
      const isInd = tp === 'individual';
      if (reqStar) reqStar.classList.toggle('hidden', isInd);
      if (cf) {
        cf.classList.toggle('is-optional', isInd);
        const reqEl = $('.req', cf);
        if (reqEl) reqEl.classList.toggle('hidden', isInd);
        if (isInd) {
          cf.classList.remove('has-err');
          const ce = $('.field-error', cf);
          if (ce) ce.classList.add('hidden');
        }
      }
      if (compInput) {
        if (isInd) {
          compInput.removeAttribute('required');
          compInput.removeAttribute('aria-required');
          compInput.setAttribute('aria-invalid', 'false');
          compInput.classList.remove('border-red-500');
        } else {
          compInput.setAttribute('required', 'required');
          compInput.setAttribute('aria-required', 'true');
        }
      }
    };
    $$('input[name="partner_type"]', form).forEach(r => r.addEventListener('change', syncCompany));
    syncCompany();
    if (preType) {
      const r = form.querySelector(`input[name="partner_type"][value="${preType}"]`);
      if (r) { r.checked = true; syncCompany(); }
    }

    form.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(form);
      if (fd.get('hp_url')) return; // honeypot spam protection

      const type = String(fd.get('partner_type') || '');
      const name = String(fd.get('fullName') || '').trim();
      const company = String(fd.get('company') || '').trim();
      const country = String(fd.get('country') || '').trim();
      const dial = String(fd.get('dialCode'));
      const rawPhoneVal = fd.get('phone');
      const parsedPhone = (typeof window.parsePhoneNumber === 'function')
        ? window.parsePhoneNumber(rawPhoneVal, dial)
        : { valid: /^\d{6,13}$/.test(toLatin(rawPhoneVal).replace(/[^\d]/g, '').replace(/^0+/, '')), dialCode: dial, nationalNumber: toLatin(rawPhoneVal).replace(/[^\d]/g, '').replace(/^0+/, ''), e164: dial + toLatin(rawPhoneVal).replace(/[^\d]/g, '').replace(/^0+/, ''), formatted: `${dial} ${toLatin(rawPhoneVal).replace(/[^\d]/g, '').replace(/^0+/, '')}` };

      const finalDial = parsedPhone.dialCode;
      const local = parsedPhone.nationalNumber;
      const e164 = parsedPhone.e164;
      const formattedPhone = parsedPhone.formatted;
      const email = toLatin(String(fd.get('email') || '').trim()).toLowerCase();

      const checks = [
        ['f-type-wrap', !!type],
        ['f-name', name.length >= 2],
        ['f-company', type === 'individual' || company.length >= 2],
        ['f-country', country.length >= 2],
        ['f-phone', parsedPhone.valid],
        ['f-email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)],
        ['consent-field', fd.get('consent') === 'yes']
      ];

      let first = null;
      checks.forEach(([id, ok]) => {
        const el = $('#' + id);
        if (!el) return;
        const field = el.classList.contains('field') ? el : el.closest('.field');
        if (field) {
          field.classList.toggle('has-err', !ok);
          const errSpan = $('.field-error', field);
          if (errSpan) errSpan.classList.toggle('hidden', ok);
        }
        if (el.matches('input,select,textarea')) {
          el.setAttribute('aria-invalid', String(!ok));
          el.classList.toggle('border-red-500', !ok);
        }
        if (!ok && !first) first = el.matches('input,select,textarea') ? el : (field ? (field.querySelector('input') || field) : el);
      });

      const alertEl = $('#partner-form-alert') || $('#formAlert');
      if (alertEl) {
        alertEl.classList.toggle('hidden', !first);
        alertEl.classList.toggle('show', !!first);
      }
      if (first) { first.focus(); first.scrollIntoView({ block: 'center' }); return; }

      const apps = Array.isArray(store.get(K.apps, [])) ? store.get(K.apps, []) : [];
      const dup = apps.find(a => a && a.email === email);
      const btn = $('button[type="submit"]', form);
      const origBtnHtml = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<span style="display:inline-flex;align-items:center;gap:8px;">${I.spark || ''}<span>${t('form.sending') || 'Sending...'}</span></span>`;
      }

      const siteLangNames = { en: 'English', ar: 'Arabic', fa: 'Persian', zh: 'Chinese' };
      // Always create a complete, fresh partner application record
      const rec = {
        form_id: 'partner-application',
        application_id: 'PAR-' + Date.now().toString(36).toUpperCase().slice(-6),
        submitted_at_utc: new Date().toISOString(),
        partner_type: type,
        fullName: name,
        company: company,
        job_title: String(fd.get('job_title') || '').trim(),
        country: country,
        city: String(fd.get('city') || '').trim(),
        preferredLanguage: String(fd.get('preferredLanguage') || lang || 'en'),
        site_language: siteLangNames[lang] || 'English',
        dialCode: finalDial,
        phone: formattedPhone || `${finalDial} ${local}`,
        whatsapp_e164: e164,
        email: email,
        website: String(fd.get('website') || '').trim(),
        programmes: fd.getAll('programmes').join(', '),
        referrals_per_year: String(fd.get('referrals_per_year') || ''),
        heard_from: String(fd.get('heard_from') || ''),
        message: String(fd.get('message') || '').trim(),
        consent: 'yes',
        lang: lang,
        source: `${SITE}${prefix()}partners/`,
        page: `/${prefix()}partners/`,
        page_path: window.location.pathname
      };

      // Dispatch to Live Google Apps Script CRM Webhooks with verified confirmation (B1)
      const payloadString = JSON.stringify(rec);
      const postHeaders = { 'Content-Type': 'text/plain;charset=utf-8' };
      const webhooks = [
        typeof PRIMARY_CRM_WEBHOOK_URL !== 'undefined' ? PRIMARY_CRM_WEBHOOK_URL : null,
        typeof UNIFIED_CRM_WEBHOOK_URL !== 'undefined' ? UNIFIED_CRM_WEBHOOK_URL : null,
        typeof CRM_WEBHOOK_URL !== 'undefined' ? CRM_WEBHOOK_URL : null
      ].filter(Boolean);

      (async () => {
        let confirmed = DEMO ? true : false;
        const uniqueUrls = [...new Set(webhooks)];

        for (const url of uniqueUrls) {
          try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 10000);
            const res = await fetch(url, {
              method: 'POST',
              headers: postHeaders,
              body: payloadString,
              signal: controller.signal
            });
            clearTimeout(timer);

            if (res.ok) {
              const resJson = await res.json().catch(() => null);
              if (resJson && (resJson.status === 'success' || resJson.status === 'ignored_duplicate')) {
                confirmed = true;
                break;
              }
            }
          } catch (e) {
            console.warn('Partner CRM sync attempt notice:', e);
          }
        }

        if (confirmed || DEMO) {
          lastSubmittedPartnerName = name;
          // T32: Store sanitized reference without raw PII, with 48h TTL
          const safeAppRecord = {
            application_id: rec.application_id,
            partner_type: rec.partner_type,
            country: rec.country,
            submitted_at_utc: rec.submitted_at_utc,
            expires_at: Date.now() + (48 * 3600 * 1000)
          };
          apps.push(safeAppRecord);
          store.set(K.apps, apps);
          store.set(K.last, { id: rec.application_id, dup: !!dup, expires_at: Date.now() + (48 * 3600 * 1000) });

          const thanksUrl = `${SITE}${prefix()}partners/thanks/` + (DEMO ? '?demo=1' : '');
          if (window.location.protocol === 'file:') {
            location.hash = '#/partners/thanks';
            route();
          } else {
            try {
              history.pushState({ page: 'thanks' }, '', thanksUrl);
              route();
            } catch (_) {
              window.location.href = thanksUrl;
            }
          }
        } else {
          // B1 requirement: do not navigate to thanks if unconfirmed, preserve inputs, show clear retry error
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = origBtnHtml;
          }
          if (alertEl) {
            alertEl.textContent = t('form.saveError') || 'Submission could not be confirmed. Please check your connection and retry, or contact us directly on WhatsApp or contact@sharifgroup.ae.';
            alertEl.classList.remove('hidden');
            alertEl.classList.add('show');
            alertEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } else {
            alert('Submission could not be confirmed. Please check your connection and retry, or contact us directly on WhatsApp or contact@sharifgroup.ae. Your input has been preserved.');
          }
        }
      })();
    });
  }

  /* ---------- THANKS PAGE ---------- */
  function viewThanks() {
    try {
      const last = store.get(K.last, null);
      const apps = Array.isArray(store.get(K.apps, [])) ? store.get(K.apps, []) : [];
      const rec = (last && last.id) ? apps.find(a => a && a.application_id === last.id) : (apps.length ? apps[apps.length - 1] : null);
      document.title = `${t('thanks.eyebrow') || 'Application received'} | Sharif Group`;
      const rawSteps = t('thanks.steps') || t('steps.items');
      const stepsList = Array.isArray(rawSteps) ? rawSteps : [];
      const applicantName = lastSubmittedPartnerName || (rec ? (rec.fullName || rec.name || '') : '');
      const thanksTitle = applicantName
        ? (t('thanks.title', { name: applicantName }) || `Thank you, ${applicantName}!`)
        : (t('thanks.titleAnonymous') || { en: 'Thank you!', fa: 'با تشکر از شما!', ar: 'شكراً لك!', zh: '谢谢您！' }[lang] || 'Thank you!');
      const thanksMsg = (last && last.dup)
        ? (t('thanks.already') || 'We already have an application with this email address. Our team will be in touch.')
        : (t('thanks.text') || 'We have received your application. Our partnerships team will contact you on WhatsApp or by email.');

      return `<div class="thanks-container"><div class="thanks">
        <div class="thanks-icon">${I.check || '<i class="fa-solid fa-check"></i>'}</div>
        <span class="eyebrow eyebrow--bronze caps">${esc(t('thanks.eyebrow') || 'Application received')}</span>
        <h1 class="display h-lg on-light" style="margin:10px 0 12px">${esc(thanksTitle)}</h1>
        <p class="lede" style="color:var(--text)">${esc(thanksMsg)}</p>
        ${rec && rec.application_id ? `<p style="font-size:13px;color:var(--muted)">${esc(t('thanks.ref') || 'Reference')}: <span class="ref">${esc(rec.application_id)}</span></p>` : ''}
        ${stepsList.length ? `<div class="summary-card"><div class="summary-body"><ol class="timeline">${stepsList.map((s, i) => `<li class="${i === 0 ? 'done' : ''}"><strong>${esc((s && s.t) || '')}</strong><span>${esc((s && s.d) || '')}</span></li>`).join('')}</ol></div></div>` : ''}
        <div class="btn-row" style="margin-top:28px"><a class="btn btn--dark" href="${SITE + prefix()}partners/">${esc(t('thanks.back') || 'Back to partner page')}</a><a class="btn btn--ghost" href="${SITE + prefix()}">${esc(t('thanks.home') || 'Go to homepage')}</a></div>
      </div></div>`;
    } catch (err) {
      console.error('viewThanks render error:', err);
      return `<div class="thanks-container"><div class="thanks">
        <div class="thanks-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12l5 5L20 7"/></svg></div>
        <span class="eyebrow eyebrow--bronze caps">Application received</span>
        <h1 class="display h-lg on-light" style="margin:10px 0 12px">Thank You!</h1>
        <p class="lede" style="color:var(--text)">We have received your application. Our partnerships team will contact you on WhatsApp or by email.</p>
        <div class="btn-row" style="margin-top:28px"><a class="btn btn--dark" href="${SITE + prefix()}partners/">Back to partner page</a><a class="btn btn--ghost" href="${SITE + prefix()}">Go to homepage</a></div>
      </div></div>`;
    }
  }

  /* ---------- event bindings & scroll handling ---------- */
  document.addEventListener('click', e => {
    if (!e.target.closest('.lang')) $$('.lang.open').forEach(b => { b.classList.remove('open'); const lb = $('.lang-btn', b); if (lb) lb.setAttribute('aria-expanded', 'false'); });
    const sc = e.target.closest('[data-scroll]');
    if (sc) {
      const target = document.getElementById(sc.dataset.scroll);
      if (target) {
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
      if (sc.dataset.type) {
        const r = $(`#partnerForm input[name="partner_type"][value="${sc.dataset.type}"]`);
        if (r) {
          r.checked = true;
          r.dispatchEvent(new Event('change'));
        }
      }
    }
  });

  /* ---------- router ---------- */
  function parseRoute() {
    if (location.hash && location.hash.length > 1) {
      const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
      if (p.includes('thanks')) return { page: 'thanks' };
      return { page: 'partners' };
    }
    const path = location.pathname.replace(/^\/+|\/+$/g, '');
    const segs = path.split('/').filter(Boolean);
    const pIdx = segs.indexOf('partners');
    if (segs.includes('thanks')) return { page: 'thanks' };
    if (pIdx !== -1) {
      const rest = segs.slice(pIdx + 1);
      if (rest[0] === 'thanks') return { page: 'thanks' };
      return { page: 'partners' };
    }
    return { page: 'partners' };
  }

  function bindPartnerCards() {
    const hoverText = t('who.hoverHint') || CARD_LABELS[lang]?.hover || 'Hover to Expand';
    const activeText = CARD_LABELS[lang]?.active || 'Active Unit';

    function activateScope(activeCard) {
      $$('.partner-accordion-card, [data-scope]').forEach(card => {
        const details = $('.service-details', card);
        const iconBox = $('.service-icon-box', card);
        const icon = iconBox ? $('i', iconBox) : null;
        const badge = $('.service-view-badge', card);
        const bgImg = $('.service-bg-img', card);

        if (card === activeCard) {
          card.classList.add('is-active');
          card.classList.remove('border-white/10');
          card.style.borderColor = '#C5A880';
          card.style.boxShadow = '0 0 35px rgba(197, 168, 128, 0.5), inset 0 0 15px rgba(197, 168, 128, 0.15)';
          card.style.transform = 'translateY(-3px)';
          if (bgImg) { bgImg.classList.remove('opacity-30'); bgImg.classList.add('opacity-75', 'scale-105'); }
          if (details) { details.style.gridTemplateRows = '1fr'; details.style.opacity = '1'; details.style.marginTop = '1.25rem'; }
          if (iconBox) {
            iconBox.classList.remove('bg-white/5', 'text-neutral-400', 'border-white/10');
            iconBox.classList.add('bg-luxury-gold', 'text-white', 'border-luxury-gold');
            iconBox.style.boxShadow = '0 0 20px rgba(197, 168, 128, 0.8)';
            iconBox.style.transform = 'scale(1.15)';
          }
          if (icon) icon.style.transform = 'rotate(12deg)';
          if (badge) {
            badge.textContent = activeText;
            badge.classList.remove('border-white/15', 'text-neutral-400');
            badge.classList.add('border-luxury-gold', 'text-luxury-gold', 'bg-luxury-gold/15');
          }
        } else {
          deactivateCard(card);
        }
      });
    }

    function deactivateCard(card) {
      const details = $('.service-details', card);
      const iconBox = $('.service-icon-box', card);
      const icon = iconBox ? $('i', iconBox) : null;
      const badge = $('.service-view-badge', card);
      const bgImg = $('.service-bg-img', card);

      card.classList.remove('is-active');
      card.classList.add('border-white/10');
      card.style.borderColor = '';
      card.style.boxShadow = 'none';
      card.style.transform = 'none';
      if (bgImg) { bgImg.classList.remove('opacity-75', 'scale-105'); bgImg.classList.add('opacity-30'); }
      if (details) { details.style.gridTemplateRows = '0fr'; details.style.opacity = '0'; details.style.marginTop = '0'; }
      if (iconBox) {
        iconBox.classList.remove('bg-luxury-gold', 'text-white', 'border-luxury-gold');
        iconBox.classList.add('bg-white/5', 'text-neutral-400', 'border-white/10');
        iconBox.style.boxShadow = 'none';
        iconBox.style.transform = 'none';
      }
      if (icon) icon.style.transform = 'none';
      if (badge) {
        badge.textContent = hoverText;
        badge.classList.remove('border-luxury-gold', 'text-luxury-gold', 'bg-luxury-gold/15');
        badge.classList.add('border-white/15', 'text-neutral-400');
      }
    }

    const accWrap = $('#who-accordion-container, #partner-services-accordion');
    if (accWrap && accWrap.dataset.bound !== '1') {
      accWrap.dataset.bound = '1';
      accWrap.addEventListener('mouseleave', () => {
        $$('.partner-accordion-card, [data-scope]', accWrap).forEach(deactivateCard);
      });
    }

    $$('.partner-accordion-card, [data-scope]').forEach(card => {
      if (card.dataset.bound === '1') return;
      card.dataset.bound = '1';
      card.addEventListener('mouseenter', () => activateScope(card));
      card.addEventListener('mouseleave', () => deactivateCard(card));
      card.addEventListener('click', e => {
        if (e.target.closest('button, a')) return;
        const wasActive = card.classList.contains('is-active');
        if (wasActive) deactivateCard(card);
        else activateScope(card);
      });
    });

    const form = $('#partnerForm');
    if (form) {
      form.querySelectorAll('input[name="partner_type"]').forEach(input => {
        input.addEventListener('change', () => {
          const card = document.querySelector(`.partner-accordion-card[data-partner-type="${input.value}"]`);
          if (card) activateScope(card);
        });
      });
    }
  }

  function updateTimeline() {
    const passportNode = document.getElementById('central-passport-node');
    const track = document.getElementById('timeline-track');
    const centralLine = document.getElementById('timeline-central-line');
    const steps = document.querySelectorAll('.timeline-step');
    if (!passportNode || !track || steps.length === 0) return;

    const trackRect = track.getBoundingClientRect();
    const viewportCenter = window.innerHeight / 2;

    const finalStep = steps[steps.length - 1];
    let maxTravel = trackRect.height;
    if (finalStep) {
      const finalBadge = finalStep.querySelector('.step-badge');
      if (finalBadge) {
        const badgeRect = finalBadge.getBoundingClientRect();
        maxTravel = badgeRect.top + (badgeRect.height / 2) - trackRect.top;
      }
    }

    if (centralLine && maxTravel > 0) {
      centralLine.style.height = `${maxTravel}px`;
    }

    let relativeY = viewportCenter - trackRect.top;
    relativeY = Math.max(0, Math.min(relativeY, maxTravel));
    passportNode.style.top = `${relativeY}px`;

    const nodeCenterY = trackRect.top + relativeY;
    const proximityThreshold = window.innerWidth < 640 ? 80 : 110;
    const arriveThreshold = 28;

    steps.forEach((step) => {
      const badge = step.querySelector('.step-badge');
      if (!badge) return;
      const badgeRect = badge.getBoundingClientRect();
      const badgeCenter = badgeRect.top + badgeRect.height / 2;
      const stepNum = step.dataset.step;
      const label = document.getElementById('congrats-label');

      if (stepNum === '4') {
        if (nodeCenterY >= badgeCenter - arriveThreshold) {
          badge.classList.remove('bg-neutral-200', 'text-neutral-600', 'bg-amber-500', 'text-neutral-950', 'ring-amber-300/60');
          badge.classList.add('badge-passed-green', 'ring-4', 'ring-emerald-300/60', 'scale-110', 'shadow-xl');
          if (label) {
            label.classList.remove('text-neutral-500', 'text-amber-600');
            label.classList.add('text-emerald-600');
          }
        } else {
          badge.classList.remove('badge-passed-green', 'bg-amber-500', 'text-white', 'text-neutral-950', 'ring-4', 'ring-emerald-300/60', 'ring-amber-300/60', 'scale-110', 'shadow-xl');
          badge.classList.add('bg-neutral-200', 'text-neutral-600');
          if (label) {
            label.classList.remove('text-emerald-600', 'text-amber-600');
            label.classList.add('text-neutral-500');
          }
        }
        return;
      }

      if (Math.abs(nodeCenterY - badgeCenter) < proximityThreshold) {
        badge.classList.remove('bg-neutral-200', 'text-neutral-600', 'badge-passed-green');
        badge.classList.add('bg-amber-500', 'text-neutral-950', 'ring-4', 'ring-amber-300/60', 'scale-110', 'shadow-xl');
      } else if (badgeCenter < nodeCenterY) {
        badge.classList.remove('bg-neutral-200', 'text-neutral-600', 'bg-amber-500', 'ring-4', 'ring-amber-300/60', 'scale-110', 'shadow-xl');
        badge.classList.add('badge-passed-green');
      } else {
        badge.classList.remove('bg-amber-500', 'badge-passed-green', 'text-white', 'text-neutral-950', 'ring-4', 'ring-amber-300/60', 'scale-110', 'shadow-xl');
        badge.classList.add('bg-neutral-200', 'text-neutral-600');
      }
    });
  }

  window.addEventListener('scroll', updateTimeline, { passive: true });
  window.addEventListener('resize', updateTimeline, { passive: true });
  window.addEventListener('load', updateTimeline, { passive: true });

  function render() {
    const r = parseRoute();
    const main = $('#main');
    if (!main) return;

    if (r.page === 'partners') {
      const hasSsrDom = !DEMO && !!document.getElementById('partnerForm') && !!document.getElementById('partner-scope-1') && !!document.getElementById('sec-timeline');
      document.body.classList.remove('bg-[#FAF6EE]', 'text-neutral-900');
      document.body.classList.add('bg-neutral-950', 'text-white');
      if (!hasSsrDom) {
        main.innerHTML = viewPartners();
      }
      initHeroSlideshow();
      bindPartnerCards();
      bindForm();
      updateTimeline();
      requestAnimationFrame(updateTimeline);
      setTimeout(updateTimeline, 60);
      setTimeout(updateTimeline, 250);
    } else if (r.page === 'thanks') {
      document.body.classList.remove('bg-neutral-950', 'text-white');
      document.body.classList.add('bg-[#FAF6EE]', 'text-neutral-900');
      main.innerHTML = viewThanks();
    } else {
      main.innerHTML = viewPartners();
      initHeroSlideshow();
      bindPartnerCards();
      bindForm();
      updateTimeline();
    }
  }

  function route() { render(); window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }

  window.addEventListener('hashchange', () => { $('#drawer')?.classList.remove('open'); route(); $('#main')?.focus({ preventScroll: true }); });
  window.addEventListener('popstate', () => { $('#drawer')?.classList.remove('open'); route(); });

  renderShell();
  render();
})();
