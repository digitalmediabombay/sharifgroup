#!/usr/bin/env python3
"""
Sharif Group - Unified i18n Sync, Partial Updater & Zero-Drift QA Validator
---------------------------------------------------------------------------
Single source of truth sync & verification:
  - src/locales/{en,ar,fa,zh}.json -> assets/locales/
  - src/locales/{en,ar,fa,zh}.json -> assets/js/legal-translations.js
  - src/partials/{navbar,footer}.html -> non-empty CRM blog headers/footers
  - src/data/programs.json & src/data/glossary.json -> automated zero-leak QA gates

Usage:
  python scripts/build_site.py --check          # Run full zero-drift QA checks
  python scripts/build_site.py --sync           # Sync locales, legal JS & blog nav/footer + run QA
  python scripts/build_site.py --dry-run        # Preview --sync changes without writing
  python scripts/build_site.py --compile-root   # (Opt-in) Also compile src/pages into workspace root
"""

import argparse
import html
from html.parser import HTMLParser
import json
import os
import re
import shutil
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(BASE_DIR, "src")
PARTIALS_DIR = os.path.join(SRC_DIR, "partials")
DATA_DIR = os.path.join(SRC_DIR, "data")
PAGES_DIR = os.path.join(SRC_DIR, "pages")
LOCALES_SRC_DIR = os.path.join(SRC_DIR, "locales")
LOCALES_ASSETS_DIR = os.path.join(BASE_DIR, "assets", "locales")
LEGAL_JS_PATH = os.path.join(BASE_DIR, "assets", "js", "legal-translations.js")
JS_DIR = os.path.join(BASE_DIR, "assets", "js")
COUNTRIES_SRC_PATH = os.path.join(DATA_DIR, "countries_i18n.json")
LANG_SW_PATH = os.path.join(JS_DIR, "language-switcher.js")
ISO_COUNTRIES_SRC_PATH = os.path.join(DATA_DIR, "iso_countries_i18n.json")
WORLDMAP_JS_PATH = os.path.join(JS_DIR, "worldmap-i18n.js")

LANGS = ("en", "ar", "fa", "zh")
NON_EN_LANGS = ("ar", "fa", "zh")
SKIP_DIRS = {
    "admin", "src", "scripts", "docs", "node_modules",
    "sharif-partners-demo", "Sharif-Webinars-Demo_1", ".git", ".vscode", "dist_vercel"
}
SKIP_FILES = {"404.html", "dashboard.html"}

HEADER_RE = re.compile(
    r'<header\s+class="site-header"\s+id="main-header">.*?</header>'
    r'(?:\s*<nav\s+class="sg-drawer"\s+id="sgDrawer"[^>]*>.*?</nav>)?',
    re.DOTALL
)
FOOTER_RE = re.compile(
    r'<footer\s+class="relative text-neutral-200[^"]*">.*?</footer>',
    re.DOTALL
)
LEAD_FORM_TAG_RE = re.compile(r'\{\{LEAD_FORM:([a-zA-Z0-9_-]+)\}\}')

RE_CJK = re.compile(r'[\u4e00-\u9fff]')
RE_ARABIC = re.compile(r'[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff]')
RE_LATIN_WORD = re.compile(r"\b[A-Za-z][A-Za-z0-9'’.-]*\b")
RE_MULTI_EN_PHRASE = re.compile(r'\b[A-Za-z]{2,}(?:\s+[A-Za-z0-9€$&+,./()-]{2,}){2,}\b')

# Safe non-translatable technical/locale metadata tokens inside JSON files
JSON_SAFE_KEY_PREFIXES = (
    "meta.",
    "lang",
    "dir",
)
JSON_SAFE_KEY_EXACT = {
    "meta.lang", "meta.dir", "lang", "dir",
}

# Language selector labels that intentionally appear in native scripts across all languages
LANG_SWITCHER_WORDS = {
    "English", "Deutsch", "Français", "Español", "Русский", "Português",
    "العربية", "فارسی", "中文", "हिन्दी", "اردو",
}

# Valid European/Latin official legal phrases & acronyms permitted verbatim in blog/legal prose
BLOG_PROSE_ALLOW_PHRASES = (
    "Autorização de Residência para Atividade de Investimento",
    "Autorização de Residência Permanente",
    "Comissão do Mercado de Valores Mobiliários",
    "Certificado de Residencia Fiscal",
    "CARICOM Single Market and Economy",
    "CARICOM Single Market",
    "Single Market and Economy",
    "Paz y Salvo",
    "Cartas de Naturaleza",
    "Casco Antiguo",
    "Pacifica Salud",
    "Banco de Portugal",
    "Millennium BCP",
    "Emaar Properties",
    "Sobha Realty",
    "UCAS Clearing",
    "Cédula E",
    "Dubai Silicon Oasis",
)

# Short technical tokens and domain symbols commonly allowed in EN/AR/FA/ZH localized UI
EXTRA_ALLOW_TOKENS = {
    "USD", "EUR", "AED", "GBP", "CHF", "CAD", "AUD",
    "UTC", "GMT", "GST", "IST", "PST", "EST", "CET", "CST", "JST", "AEST",
    "COVID", "URL", "SEO", "SMS", "API", "CRM", "PDF", "CSV", "DOCX",
    "STEM", "TU9", "GRE", "GMAT", "SAT", "ACT", "AP", "IB", "GCSE", "IGCSE",
    "A-Level", "BSc", "MSc", "BA", "MA", "PhD", "LLM", "LLB", "MD", "MBA",
    "IELTS", "TOEFL", "Duolingo", "UCAS", "MOI", "CAS", "UKVI", "DLD", "RERA",
    "AIMA", "CMVM", "AFM", "NIF", "CBI", "CBIU", "RBI", "IMC", "ORN", "BRN",
    "Ejari", "Oqood", "OQoOd", "Sharia", "Sperrkonto", "Numerus", "Clausus", "Matura",
    "Cédula", "Apostille", "eVisa", "e-Visa", "VOA", "VIP", "FAQ", "FAQs",
    "LinkedIn", "Instagram", "Google", "WhatsApp", "Zoom", "YouTube", "Android", "Chrome",
    "Tazkira", "Nikah", "CARICOM", "CSME", "OECS", "OAS", "GCC", "EU", "EEA", "UK", "US", "USA", "UAE",
    "SVG", "PNG", "JPG", "WebP", "MP4", "HTTP", "HTTPS",
    "H.E", "Dr", "Prof", "Mr", "Mrs", "Ms",
}


def load_json(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def get_nested(data, dotted_key):
    cur = data
    for part in dotted_key.split("."):
        if isinstance(cur, dict) and part in cur:
            cur = cur[part]
        else:
            return None
    return cur


def flatten_dict(obj, prefix=""):
    out = {}
    if isinstance(obj, dict):
        for k, v in obj.items():
            full_k = f"{prefix}.{k}" if prefix else k
            out.update(flatten_dict(v, full_k))
    else:
        out[prefix] = obj
    return out


def detect_lang(rel_path):
    norm = rel_path.replace("\\", "/").lstrip("/")
    first = norm.split("/", 1)[0]
    return first if first in NON_EN_LANGS else "en"


def _apply_attr_i18n(template_html, locale_data, lang):
    if lang == "en":
        return template_html
    for data_attr, target_attr in (("data-i18n-placeholder", "placeholder"), ("data-i18n-label", "label")):
        tag_re = re.compile(rf'<([a-zA-Z0-9]+)\b[^>]*\b{re.escape(data_attr)}="([^"]+)"[^>]*>', re.DOTALL)

        def _repl_attr(m):
            open_tag = m.group(0)
            key = m.group(2)
            val = get_nested(locale_data, key)
            if not isinstance(val, str) or not val.strip():
                return open_tag
            escaped = html.escape(val, quote=True)
            target_pat = re.compile(rf'(?<![a-zA-Z0-9_-]){re.escape(target_attr)}="[^"]*"', re.DOTALL)
            if target_pat.search(open_tag):
                return target_pat.sub(lambda _x: f'{target_attr}="{escaped}"', open_tag, count=1)
            return re.sub(r'\s*(\/?>)$', rf' {target_attr}="{escaped}"\1', open_tag, count=1)

        template_html = tag_re.sub(_repl_attr, template_html)
    return template_html


def apply_i18n_to_partial(template_html, locale_data, lang):
    if lang == "en":
        return template_html

    out = _apply_attr_i18n(template_html, locale_data, lang)

    tag_re = re.compile(r'(<([a-zA-Z0-9]+)\b[^>]*\b(data-i18n(?:-html)?)="([^"]+)"[^>]*>)(.*?)(</\2>)', re.DOTALL)

    def _repl(match):
        open_tag, _tag, attr_name, key, inner, close_tag = match.groups()
        val = get_nested(locale_data, key)
        if not isinstance(val, str) or not val.strip():
            return match.group(0)
        if attr_name == "data-i18n-html":
            return f"{open_tag}{val}{close_tag}"
        suffix = ""
        work_inner = inner
        star_m = re.search(r'(<span[^>]*class="[^"]*text-red-500[^"]*"[^>]*>\s*\*\s*</span>)\s*$', inner, re.DOTALL)
        if star_m:
            suffix = " " + star_m.group(1)
            work_inner = inner[:star_m.start()]
            val = re.sub(r'\s*\*\s*$', '', val)
        if "<" in work_inner and ">" in work_inner:
            return match.group(0)
        return f"{open_tag}{html.escape(val, quote=False)}{suffix}{close_tag}"

    out = tag_re.sub(_repl, out)
    out = tag_re.sub(_repl, out)
    return out


def render_partial(raw_html, lang, locale_data):
    prefix = "" if lang == "en" else f"/{lang}"
    rendered = raw_html.replace("{{LANG_PREFIX}}", prefix)
    rendered = rendered.replace("{{LANG_CODE_UPPER}}", lang.upper())

    rendered = re.sub(
        r'<li class="sg-lang-item is-current">',
        '<li class="sg-lang-item">',
        rendered
    )
    rendered = re.sub(
        rf'<li class="sg-lang-item">\s*(<a href="(?:/{lang}/|/)" data-lang="{lang}")',
        r'<li class="sg-lang-item is-current">\n                            \1',
        rendered
    )
    rendered = rendered.replace('class="sg-drawer-lang-btn is-active"', 'class="sg-drawer-lang-btn"')
    rendered = re.sub(
        rf'(<a href="(?:/{lang}/|/)" class="sg-drawer-lang-btn)(" data-lang="{lang}")',
        r'\1 is-active\2',
        rendered
    )

    return apply_i18n_to_partial(rendered, locale_data, lang)


def sync_locales(dry_run=False):
    synced = 0
    changed = 0
    for lang in LANGS:
        src = os.path.join(LOCALES_SRC_DIR, f"{lang}.json")
        dst = os.path.join(LOCALES_ASSETS_DIR, f"{lang}.json")
        if not os.path.exists(src):
            raise FileNotFoundError(f"Missing locale source: {src}")
        load_json(src)
        with open(src, "rb") as f:
            src_bytes = f.read()
        dst_bytes = open(dst, "rb").read() if os.path.exists(dst) else None
        if src_bytes != dst_bytes:
            changed += 1
            if not dry_run:
                shutil.copy2(src, dst)
        synced += 1
    return synced, changed


def _extract_legal_js_object():
    if not os.path.exists(LEGAL_JS_PATH):
        return None
    raw = open(LEGAL_JS_PATH, "r", encoding="utf-8").read()
    m = re.match(r'^window\.LEGAL_TRANSLATIONS\s*=\s*(\{.*\})\s*;?\s*$', raw, re.DOTALL)
    if not m:
        raise ValueError("Unable to parse window.LEGAL_TRANSLATIONS in assets/js/legal-translations.js")
    return json.loads(m.group(1))


def _sync_dict_schema_from_locale(template_obj, locale_obj):
    if isinstance(template_obj, dict) and isinstance(locale_obj, dict):
        out = {}
        for k, v in template_obj.items():
            if k in locale_obj:
                out[k] = _sync_dict_schema_from_locale(v, locale_obj[k])
            else:
                out[k] = v
        return out
    return locale_obj


def sync_legal_translations(locales, dry_run=False):
    current = _extract_legal_js_object()
    if current is None:
        return False
    updated = {}
    for lang in LANGS:
        cur_lang = current.get(lang, {})
        loc = locales[lang]
        synced_lang = {}
        for k, v in cur_lang.items():
            if isinstance(v, dict) and isinstance(loc.get(k), dict):
                synced_lang[k] = _sync_dict_schema_from_locale(v, loc[k])
            elif k in loc and not isinstance(v, dict):
                synced_lang[k] = loc[k]
            else:
                synced_lang[k] = v
        updated[lang] = synced_lang

    new_js = "window.LEGAL_TRANSLATIONS = " + json.dumps(updated, ensure_ascii=False, indent=2) + ";\n"
    orig_js = open(LEGAL_JS_PATH, "r", encoding="utf-8").read()
    if new_js != orig_js:
        if not dry_run:
            with open(LEGAL_JS_PATH, "w", encoding="utf-8", newline="\n") as f:
                f.write(new_js)
        return True
    return False


def sync_countries_i18n(dry_run=False):
    if not os.path.exists(COUNTRIES_SRC_PATH) or not os.path.exists(LANG_SW_PATH):
        return False
    countries = load_json(COUNTRIES_SRC_PATH)
    compact = json.dumps(dict(sorted(countries.items())), ensure_ascii=False, separators=(",", ":"))
    raw = open(LANG_SW_PATH, "r", encoding="utf-8").read()
    pat = re.compile(r'(window\.SG_COUNTRIES_I18N\s*=\s*)\{.*?\};', re.DOTALL)
    if not pat.search(raw):
        return False
    new_raw = pat.sub(lambda m: f"{m.group(1)}{compact};", raw, count=1)
    if new_raw != raw:
        if not dry_run:
            with open(LANG_SW_PATH, "w", encoding="utf-8", newline="\n") as f:
                f.write(new_raw)
        return True
    return False


def sync_worldmap_i18n(dry_run=False):
    if not os.path.exists(ISO_COUNTRIES_SRC_PATH) or not os.path.exists(WORLDMAP_JS_PATH):
        return False
    iso_countries = load_json(ISO_COUNTRIES_SRC_PATH)
    compact = json.dumps(dict(sorted(iso_countries.items())), ensure_ascii=False, separators=(",", ":"))
    raw = open(WORLDMAP_JS_PATH, "r", encoding="utf-8").read()
    pat = re.compile(r'(window\.SG_ISO_COUNTRIES_I18N\s*=\s*)\{.*?\};', re.DOTALL)
    if not pat.search(raw):
        return False
    new_raw = pat.sub(lambda m: f"{m.group(1)}{compact};", raw, count=1)
    if new_raw != raw:
        if not dry_run:
            with open(WORLDMAP_JS_PATH, "w", encoding="utf-8", newline="\n") as f:
                f.write(new_raw)
        return True
    return False


def iter_public_html():
    for root, dirs, files in os.walk(BASE_DIR):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for fn in sorted(files):
            if not fn.endswith(".html"):
                continue
            if fn in SKIP_FILES or fn.startswith("WorldMap"):
                continue
            full_path = os.path.join(root, fn)
            rel_path = os.path.relpath(full_path, BASE_DIR)
            yield full_path, rel_path


def compile_src_pages(rendered_nav, rendered_foot, rendered_form_base, dry_run=False):
    compiled = 0
    written = 0
    for lang in LANGS:
        lang_src = os.path.join(PAGES_DIR, lang)
        if not os.path.isdir(lang_src):
            continue
        for root, _, files in os.walk(lang_src):
            for fn in sorted(files):
                if not fn.endswith(".html"):
                    continue
                tpl_path = os.path.join(root, fn)
                sub_rel = os.path.relpath(tpl_path, lang_src)
                out_path = os.path.join(BASE_DIR, sub_rel) if lang == "en" else os.path.join(BASE_DIR, lang, sub_rel)

                with open(tpl_path, "r", encoding="utf-8") as f:
                    out = f.read()

                out = out.replace("{{NAVBAR}}", rendered_nav[lang])
                out = out.replace("{{FOOTER}}", rendered_foot[lang])
                out = LEAD_FORM_TAG_RE.sub(
                    lambda m: rendered_form_base[lang].replace("{{FORM_ID}}", m.group(1)),
                    out
                )
                out = out.replace('href="assets/css/multilingual.css', 'href="/assets/css/multilingual.css')
                out = out.replace('src="imclogo.webp"', 'src="/imclogo.webp"')

                compiled += 1
                prev = None
                if os.path.exists(out_path):
                    with open(out_path, "r", encoding="utf-8") as f:
                        prev = f.read()
                if prev != out:
                    written += 1
                    if not dry_run:
                        os.makedirs(os.path.dirname(out_path), exist_ok=True)
                        with open(out_path, "w", encoding="utf-8", newline="\n") as f:
                            f.write(out)
    return compiled, written


def sync_crm_generated_pages(rendered_nav, rendered_foot, dry_run=False):
    """Keep rendered navbar & footer in sync on pre-rendered CRM blog/ and events/ pages."""
    scanned = 0
    updated = 0
    for full_path, rel_path in iter_public_html():
        norm = rel_path.replace("\\", "/")
        parts = norm.split("/")
        is_crm_dir = any(p in ("blog", "events", "webinars") for p in parts[:-1])
        if not is_crm_dir:
            continue
        scanned += 1
        lang = detect_lang(rel_path)
        with open(full_path, "r", encoding="utf-8") as f:
            orig = f.read()
        new = orig
        hm = HEADER_RE.search(new)
        if hm and len(hm.group(0)) > 80:
            new = HEADER_RE.sub(lambda _m: rendered_nav[lang], new, count=1)
        fm = FOOTER_RE.search(new)
        if fm and len(fm.group(0)) > 120:
            new = FOOTER_RE.sub(lambda _m: rendered_foot[lang], new, count=1)
        new = new.replace('href="assets/css/multilingual.css', 'href="/assets/css/multilingual.css')
        new = new.replace('src="imclogo.webp"', 'src="/imclogo.webp"')
        if new != orig:
            updated += 1
            if not dry_run:
                with open(full_path, "w", encoding="utf-8", newline="\n") as f:
                    f.write(new)
    return scanned, updated


class _VisibleTextExtractor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip_depth = 0
        self.lang_menu_depth = 0
        self.in_option = False
        self.chunks = []
        self.attrs = []

    def handle_starttag(self, tag, attrs):
        attr_map = dict(attrs)
        cls = attr_map.get("class", "") or ""
        if tag in ("script", "style", "noscript", "svg", "template"):
            self.skip_depth += 1
            return
        if "sg-lang-menu" in cls or "sg-drawer-langs" in cls or "sg-lang-pill" in cls:
            self.lang_menu_depth += 1
        if tag == "option":
            self.in_option = True
        for attr_name in ("placeholder", "label"):
            val = attr_map.get(attr_name)
            if val and not attr_map.get("type") == "email":
                self.attrs.append((tag, attr_name, val))

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript", "svg", "template"):
            if self.skip_depth > 0:
                self.skip_depth -= 1
            return
        if tag == "option":
            self.in_option = False
        if self.lang_menu_depth > 0 and tag in ("ul", "div", "button"):
            self.lang_menu_depth = max(0, self.lang_menu_depth - 1)

    def handle_data(self, data):
        if self.skip_depth > 0 or self.lang_menu_depth > 0:
            return
        text = " ".join(data.split())
        if text:
            self.chunks.append(text)


def _strip_allowed_tokens(text, allow_tokens, extra_phrases=()):
    s = text
    # Remove template partial slots and JS interpolation placeholders
    s = re.sub(r'\{\{(?:NAVBAR|FOOTER|LEAD_FORM:[A-Za-z0-9_-]+)\}\}', ' ', s)
    s = re.sub(r'\$\{[^}]+\}', ' ', s)
    # Remove emails, URLs, paths, numbers with units
    s = re.sub(r'\S+@\S+\.\S+', ' ', s)
    s = re.sub(r'https?://\S+', ' ', s)
    for sw in LANG_SWITCHER_WORDS:
        s = s.replace(sw, ' ')
    for phr in extra_phrases:
        s = s.replace(phr, ' ')
    # Remove UTC/GMT offsets like UTC+04:00
    s = re.sub(r'\b(?:UTC|GMT)[+-]\d{2}:\d{2}\b', ' ', s)
    # Remove phone/country code prefixes like +93 AF -
    s = re.sub(r'\+\d+\s+[A-Z]{2}\b', ' ', s)
    return s


def _find_unallowlisted_latin(text, allow_tokens, zh_mode=False, extra_phrases=()):
    cleaned = _strip_allowed_tokens(text, allow_tokens, extra_phrases)
    # Quick detection of 3+ consecutive English words
    for m in RE_MULTI_EN_PHRASE.finditer(cleaned):
        phrase = m.group(0)
        words = [w.strip(".,:;!?()[]{}\"'`~") for w in phrase.split()]
        non_allowed = [w for w in words if w and not w.isdigit() and w not in allow_tokens and w.upper() not in allow_tokens]
        if len(non_allowed) >= 2:
            return phrase
    # Individual suspect words (>=4 chars in AR/FA/ZH, or >=3 lowercase/MixedTitle letters in ZH/AR/FA prose)
    for m in RE_LATIN_WORD.finditer(cleaned):
        tok = m.group(0).strip(".-'’")
        if not tok or tok.isdigit():
            continue
        if tok in allow_tokens or tok.upper() in allow_tokens:
            continue
        if len(tok) <= 2:
            continue
        # Allow unit abbreviations or ordinal numbers (100k, 1st, 2nd, 500k)
        if re.fullmatch(r'\d+(?:k|m|st|nd|rd|th)', tok, re.I):
            continue
        # Allow CSS hex colors or HTML entity fragments
        if re.fullmatch(r'[0-9a-fA-F]{6}', tok):
            continue
        # Catch words >= 4 chars (or 3-char English stopwords like "and", "the", "for", "new", "via", "top", "day", "per", "max", "min", "tax", "off")
        if len(tok) >= 4 or tok.lower() in {
            "the", "and", "for", "are", "not", "all", "can", "you", "our", "who",
            "why", "how", "per", "day", "off", "map", "tax", "new", "yes", "now",
            "via", "see", "any", "get", "has", "out", "pay", "low", "fee", "two",
            "one", "six", "age", "max", "min", "top", "job", "buy", "own",
        }:
            return tok
    return None


def run_qa_checks(programs_data, glossary_data, locales):
    errors = []

    qa_allow = glossary_data.get("qa_allowlist", {})
    allow_tokens = set(qa_allow.get("short_codes", [])) | set(qa_allow.get("zh_developer_brand_suffixes", [])) | EXTRA_ALLOW_TOKENS
    blog_allow_tokens = allow_tokens | set(qa_allow.get("blog_proper_nouns", []))
    forbidden_global = qa_allow.get("forbidden_global_phrases", [])
    terms = glossary_data.get("terms", {})

    # ------------------------------------------------------------------
    # 1. Locale JSON Parity (en vs ar/fa/zh) + Asset Mirror Parity
    # ------------------------------------------------------------------
    en_flat = flatten_dict(locales["en"])
    for lang in LANGS:
        src_p = os.path.join(LOCALES_SRC_DIR, f"{lang}.json")
        dst_p = os.path.join(LOCALES_ASSETS_DIR, f"{lang}.json")
        if not os.path.exists(dst_p):
            errors.append(f"Missing synced asset locale: {dst_p}")
        elif open(src_p, "rb").read() != open(dst_p, "rb").read():
            errors.append(f"Locale drift detected: src/locales/{lang}.json != assets/locales/{lang}.json (run --sync)")

    for lang in NON_EN_LANGS:
        loc_flat = flatten_dict(locales[lang])
        missing = [k for k in en_flat if k not in loc_flat]
        if missing:
            errors.append(f"Missing {len(missing)} key(s) in {lang}.json vs en.json: {missing[:8]}")

        for key, val in loc_flat.items():
            if not isinstance(val, str):
                continue
            if key in JSON_SAFE_KEY_EXACT or key.startswith("meta.") or key.endswith(".country") and val.isupper() and len(val) <= 3:
                continue
            for gf in forbidden_global:
                if gf in val:
                    errors.append(f"Forbidden phrase '{gf}' in src/locales/{lang}.json [{key}]")
            for term_id, spec in terms.items():
                if term_id == "investment_costs" and ("education" in key or "academic" in key):
                    continue
                for bad in spec.get(f"forbidden_{lang}", []):
                    if bad and bad in val:
                        errors.append(f"Glossary violation ({term_id}) in src/locales/{lang}.json [{key}]: found '{bad}'")
            if lang in ("ar", "fa") and RE_CJK.search(val):
                if val.strip() not in ("الصينية (中文)", "چینی (中文)"):
                    errors.append(f"Cross-script CJK chars in src/locales/{lang}.json [{key}]: {val[:80]}")
            elif lang == "zh" and RE_ARABIC.search(val):
                # Allow Arabic switcher string if stored in locale, otherwise forbid
                if val.strip() not in LANG_SWITCHER_WORDS:
                    errors.append(f"Cross-script Arabic/Persian chars in src/locales/zh.json [{key}]: {val[:80]}")

            # Scan string values for leftover English prose/words
            # Skip known technical URLs/paths/CSS classes inside locale strings
            if re.match(r'^(/|https?://|mailto:|#[0-9a-fA-F]{3,8}$)', val.strip()):
                continue
            # Strip embedded href/src/class attributes if value holds HTML
            prose_only = re.sub(r'<[^>]+>', ' ', val)
            prose_only = re.sub(r'\{[^}]+\}', ' ', prose_only)
            hit = _find_unallowlisted_latin(prose_only, allow_tokens, zh_mode=(lang == "zh"))
            if hit:
                errors.append(f"Untranslated Latin '{hit}' in src/locales/{lang}.json [{key}]: {prose_only[:90]}")

    # ------------------------------------------------------------------
    # 2. Legal JS Parity Check
    # ------------------------------------------------------------------
    legal_obj = _extract_legal_js_object()
    if legal_obj is not None:
        for lang in LANGS:
            loc = locales[lang]
            cur_lang = legal_obj.get(lang, {})
            for sec, sec_val in cur_lang.items():
                if not isinstance(sec_val, dict):
                    continue
                loc_sec = loc.get(sec, {})
                for k, v in flatten_dict(sec_val).items():
                    lv = get_nested(loc_sec, k)
                    if lv != v:
                        errors.append(f"legal-translations.js drift in {lang}.{sec}.{k} (run --sync)")
                        break

    # ------------------------------------------------------------------
    # 3. src/pages & src/partials Integrity, Key Validity & Option Parity
    # ------------------------------------------------------------------
    attr_key_re = re.compile(r'\b(?:data-i18n|data-i18n-html|data-i18n-placeholder|data-i18n-label)="([^"]+)"')
    for root, _, files in os.walk(PARTIALS_DIR):
        for fn in sorted(files):
            if not fn.endswith(".html"):
                continue
            p = os.path.join(root, fn)
            txt = open(p, "r", encoding="utf-8").read()
            for key in attr_key_re.findall(txt):
                if get_nested(locales["en"], key) is None:
                    errors.append(f"Invalid i18n key '{key}' in {os.path.relpath(p, BASE_DIR)}")

    # Extract EN program <select> option maps (value -> data-i18n) for parity across AR/FA/ZH
    select_opt_re = re.compile(r'<option\b([^>]*)>', re.DOTALL)
    en_prog_selects = {}
    for root, _, files in os.walk(os.path.join(PAGES_DIR, "en", "programs")):
        for fn in sorted(files):
            if not fn.endswith(".html"):
                continue
            full_p = os.path.join(root, fn)
            rel_sub = os.path.relpath(full_p, os.path.join(PAGES_DIR, "en"))
            txt = open(full_p, "r", encoding="utf-8").read()
            pairs = []
            for m in select_opt_re.finditer(txt):
                attrs = m.group(1)
                km = re.search(r'\bdata-i18n="(programs\.[^"]+\.form_option[^"]*)"', attrs)
                vm = re.search(r'\bvalue="([^"]*)"', attrs)
                if km and vm:
                    pairs.append((vm.group(1), km.group(1)))
            if pairs:
                en_prog_selects[rel_sub] = pairs

    for lang in LANGS:
        lang_dir = os.path.join(PAGES_DIR, lang)
        if not os.path.isdir(lang_dir):
            continue
        for root, _, files in os.walk(lang_dir):
            for fn in sorted(files):
                if not fn.endswith(".html"):
                    continue
                full_p = os.path.join(root, fn)
                rel_p = os.path.relpath(full_p, BASE_DIR).replace("\\", "/")
                txt = open(full_p, "r", encoding="utf-8").read()

                # Check valid i18n keys
                for key in attr_key_re.findall(txt):
                    if get_nested(locales["en"], key) is None:
                        errors.append(f"Invalid i18n key '{key}' in {rel_p}")

                # Check balanced <main> and {{FOOTER}} after </main>
                main_opens = len(re.findall(r'<main\b', txt))
                main_closes = len(re.findall(r'</main>', txt))
                if main_opens != main_closes or main_opens != 1:
                    errors.append(f"Unbalanced <main> tags ({main_opens} open, {main_closes} close) in {rel_p}")
                if "{{FOOTER}}" in txt and "</main>" in txt:
                    if txt.rfind("{{FOOTER}}") < txt.rfind("</main>"):
                        errors.append(f"{{{{FOOTER}}}} appears inside/before </main> in {rel_p}")

                # Check unresolved template placeholders other than allowed page slots
                allowed_slots = {"NAVBAR", "FOOTER"}
                for tok in re.findall(r'\{\{([A-Z0-9_:-]+)\}\}', txt):
                    base_tok = tok.split(":", 1)[0]
                    if base_tok not in allowed_slots and base_tok != "LEAD_FORM":
                        errors.append(f"Unexpected template token '{{{{{tok}}}}}' in {rel_p}")

                # Check program option parity vs EN
                if lang in NON_EN_LANGS:
                    sub_rel = os.path.relpath(full_p, lang_dir)
                    if sub_rel in en_prog_selects:
                        cur_pairs = []
                        for m in select_opt_re.finditer(txt):
                            attrs = m.group(1)
                            km = re.search(r'\bdata-i18n="(programs\.[^"]+\.form_option[^"]*)"', attrs)
                            vm = re.search(r'\bvalue="([^"]*)"', attrs)
                            if km and vm:
                                cur_pairs.append((vm.group(1), km.group(1)))
                        if cur_pairs != en_prog_selects[sub_rel]:
                            errors.append(f"Program <option> value/key mismatch vs EN in {rel_p}")

                # Check visible content in AR/FA/ZH pages
                if lang in NON_EN_LANGS:
                    no_script_txt = re.sub(r'<script\b.*?</script>', '', txt, flags=re.DOTALL | re.IGNORECASE)
                    no_script_txt = re.sub(r'<style\b.*?</style>', '', no_script_txt, flags=re.DOTALL | re.IGNORECASE)
                    for gf in forbidden_global:
                        if gf in no_script_txt:
                            errors.append(f"Forbidden phrase '{gf}' in {rel_p}")
                    ex = _VisibleTextExtractor()
                    ex.feed(txt)
                    visible_items = [("text", c) for c in ex.chunks] + [(a, v) for _, a, v in ex.attrs]
                    for kind, chunk in visible_items:
                        if lang in ("ar", "fa") and RE_CJK.search(chunk):
                            if not any(ok in chunk for ok in ("الصينية (中文)", "چینی (中文)")):
                                errors.append(f"Cross-script CJK char in {rel_p} ({kind}): {chunk[:80]}")
                        elif lang == "zh" and RE_ARABIC.search(chunk):
                            if not any(sw in chunk for sw in LANG_SWITCHER_WORDS):
                                errors.append(f"Cross-script Arabic/Persian char in {rel_p} ({kind}): {chunk[:80]}")
                        for term_id, spec in terms.items():
                            if term_id == "investment_costs" and "educationaladvisory" in rel_p:
                                continue
                            for bad in spec.get(f"forbidden_{lang}", []):
                                if bad and bad in chunk:
                                    errors.append(f"Glossary violation ({term_id}) in {rel_p} ({kind}): '{bad}' in '{chunk[:80]}'")
                        hit = _find_unallowlisted_latin(chunk, allow_tokens, zh_mode=(lang == "zh"), extra_phrases=BLOG_PROSE_ALLOW_PHRASES)
                        if hit:
                            errors.append(f"Untranslated Latin '{hit}' in {rel_p} ({kind}): {chunk[:90]}")

    # ------------------------------------------------------------------
    # 4. Pre-rendered CRM blog/ and events/ Validation (AR/FA/ZH)
    # ------------------------------------------------------------------
    for lang in NON_EN_LANGS:
        for section in ("blog", "events"):
            sec_dir = os.path.join(BASE_DIR, lang, section)
            if not os.path.isdir(sec_dir):
                continue
            for root, _, files in os.walk(sec_dir):
                for fn in sorted(files):
                    if not fn.endswith(".html"):
                        continue
                    full_p = os.path.join(root, fn)
                    rel_p = os.path.relpath(full_p, BASE_DIR).replace("\\", "/")
                    txt = open(full_p, "r", encoding="utf-8").read()

                    no_script_txt = re.sub(r'<script\b.*?</script>', '', txt, flags=re.DOTALL | re.IGNORECASE)
                    no_script_txt = re.sub(r'<style\b.*?</style>', '', no_script_txt, flags=re.DOTALL | re.IGNORECASE)
                    for gf in forbidden_global:
                        if gf in no_script_txt:
                            errors.append(f"Forbidden phrase '{gf}' in {rel_p}")

                    # Validate every data-i18n* attribute resolves in en.json
                    for key in attr_key_re.findall(txt):
                        if get_nested(locales["en"], key) is None:
                            errors.append(f"Invalid i18n key '{key}' in {rel_p}")

                    # Inspect <title> + full <body> excluding synced <header>/<nav id="sgDrawer"> and <footer>
                    scan_html = txt
                    scan_html = HEADER_RE.sub("", scan_html)
                    scan_html = FOOTER_RE.sub("", scan_html)
                    head_m = re.search(r'</head>', scan_html, re.IGNORECASE)
                    title_m = re.search(r'<title>(.*?)</title>', txt, re.DOTALL)
                    if head_m:
                        scan_html = (title_m.group(0) if title_m else "") + "\n" + scan_html[head_m.end():]
                    ex = _VisibleTextExtractor()
                    ex.feed(scan_html)
                    for kind, chunk in [("text", c) for c in ex.chunks] + [(a, v) for _, a, v in ex.attrs]:
                        if lang in ("ar", "fa") and RE_CJK.search(chunk):
                            if not any(ok in chunk for ok in ("الصينية (中文)", "چینی (中文)")):
                                errors.append(f"Cross-script CJK char in {rel_p} ({kind}): {chunk[:80]}")
                        elif lang == "zh" and RE_ARABIC.search(chunk):
                            if not any(sw in chunk for sw in LANG_SWITCHER_WORDS):
                                errors.append(f"Cross-script Arabic/Persian char in {rel_p} ({kind}): {chunk[:80]}")
                        for term_id, spec in terms.items():
                            if term_id == "investment_costs" and ("州内居民学费标准" in chunk or "educational" in rel_p or "university" in rel_p or "tuition" in rel_p or "grenada-passport-easy-way" in rel_p):
                                continue
                            for bad in spec.get(f"forbidden_{lang}", []):
                                if bad and bad in chunk:
                                    errors.append(f"Glossary violation ({term_id}) in {rel_p} ({kind}): '{bad}' in '{chunk[:80]}'")
                        hit = _find_unallowlisted_latin(chunk, blog_allow_tokens, zh_mode=(lang == "zh"), extra_phrases=BLOG_PROSE_ALLOW_PHRASES)
                        if hit:
                            errors.append(f"Untranslated Latin '{hit}' in {rel_p} ({kind}): {chunk[:90]}")

    # ------------------------------------------------------------------
    # 5. JS Dictionary Contamination & Forbidden Phrases Check
    # ------------------------------------------------------------------
    js_files = [
        "legal-translations.js",
        "partners-i18n.js",
        "webinars-i18n.js",
        "language-switcher.js",
        "whatsapp-widget.js",
        "forms.js",
        "blog-translator.js",
    ]
    for jf in js_files:
        jp = os.path.join(JS_DIR, jf)
        if not os.path.exists(jp):
            continue
        raw = open(jp, "r", encoding="utf-8").read()
        for gf in ("](mailto:", "استشارة حول الكتاب", "مشاوره کتاب", "Cookie usage范围"):
            if gf in raw:
                errors.append(f"Forbidden leaked string '{gf}' in assets/js/{jf}")

    # Verify countries_i18n.json and language-switcher.js SG_COUNTRIES_I18N parity
    if os.path.exists(COUNTRIES_SRC_PATH):
        countries_data = load_json(COUNTRIES_SRC_PATH)
        for cname, cvals in countries_data.items():
            for l in NON_EN_LANGS:
                val = cvals.get(l, "")
                if not val or re.search(r'[A-Za-z]', val):
                    errors.append(f"Invalid/untranslated country '{cname}' for lang '{l}' in countries_i18n.json: '{val}'")
        if os.path.exists(LANG_SW_PATH):
            ls_raw = open(LANG_SW_PATH, "r", encoding="utf-8").read()
            m_geo = re.search(r'window\.SG_COUNTRIES_I18N\s*=\s*(\{.*?\});', ls_raw, re.DOTALL)
            if not m_geo:
                errors.append("Missing window.SG_COUNTRIES_I18N block in assets/js/language-switcher.js")
            else:
                try:
                    ls_geo = json.loads(m_geo.group(1))
                    if ls_geo != countries_data:
                        errors.append("SG_COUNTRIES_I18N drift in language-switcher.js vs countries_i18n.json (run --sync)")
                except Exception as ex:
                    errors.append(f"Invalid JSON in SG_COUNTRIES_I18N: {ex}")

    # Verify iso_countries_i18n.json, worldmap-i18n.js & all 8 WorldMap iframes
    if os.path.exists(ISO_COUNTRIES_SRC_PATH):
        iso_data = load_json(ISO_COUNTRIES_SRC_PATH)
        for iso_code, cvals in iso_data.items():
            for l in NON_EN_LANGS:
                val = cvals.get(l, "")
                if not val or re.search(r'[A-Za-z]', val):
                    errors.append(f"Invalid ISO country '{iso_code}' for lang '{l}' in iso_countries_i18n.json: '{val}'")
        if os.path.exists(WORLDMAP_JS_PATH):
            wm_raw = open(WORLDMAP_JS_PATH, "r", encoding="utf-8").read()
            m_iso = re.search(r'window\.SG_ISO_COUNTRIES_I18N\s*=\s*(\{.*?\});', wm_raw, re.DOTALL)
            if not m_iso:
                errors.append("Missing window.SG_ISO_COUNTRIES_I18N block in assets/js/worldmap-i18n.js")
            else:
                try:
                    if json.loads(m_iso.group(1)) != iso_data:
                        errors.append("SG_ISO_COUNTRIES_I18N drift in worldmap-i18n.js vs iso_countries_i18n.json (run --sync)")
                except Exception as ex:
                    errors.append(f"Invalid JSON in SG_ISO_COUNTRIES_I18N: {ex}")
    wm_dir = os.path.join(BASE_DIR, "assets", "media", "programs", "citizenshipbyinvestment")
    if os.path.isdir(wm_dir):
        for prog in os.listdir(wm_dir):
            pdir = os.path.join(wm_dir, prog)
            if not os.path.isdir(pdir):
                continue
            for fn in os.listdir(pdir):
                if fn.endswith(".html"):
                    wtxt = open(os.path.join(pdir, fn), "r", encoding="utf-8").read()
                    if "sgLocalizeAmChartsMap" not in wtxt or "/assets/js/worldmap-i18n.js" not in wtxt:
                        errors.append(f"WorldMap iframe missing localization wrapper: {prog}/{fn}")

    # Verify target programs in data config exist in locales
    for slug in programs_data.get("citizenship", {}):
        loc_key = "stkitts" if slug == "st-kitts" else ("stlucia" if slug == "st-lucia" else slug)
        for lang in LANGS:
            if loc_key not in locales[lang].get("programs", {}):
                errors.append(f"Missing locale entry 'programs.{loc_key}' in {lang}.json")

    return errors


def main():
    parser = argparse.ArgumentParser(description="Sharif Group Unified i18n Sync & QA")
    parser.add_argument("--dry-run", action="store_true", help="Preview sync changes without modifying files")
    parser.add_argument("--check", action="store_true", help="Run zero-drift QA checks only")
    parser.add_argument("--sync", action="store_true", help="Sync locales, legal JS & blog nav/footer (no root compile)")
    parser.add_argument("--compile-root", action="store_true", help="Opt-in: also compile src/pages into workspace root")
    args = parser.parse_args()

    programs_data = load_json(os.path.join(DATA_DIR, "programs.json"))
    glossary_data = load_json(os.path.join(DATA_DIR, "glossary.json"))
    locales = {lang: load_json(os.path.join(LOCALES_SRC_DIR, f"{lang}.json")) for lang in LANGS}

    if not args.check:
        synced_loc, changed_loc = sync_locales(dry_run=args.dry_run)
        legal_changed = sync_legal_translations(locales, dry_run=args.dry_run)
        geo_changed = sync_countries_i18n(dry_run=args.dry_run)
        wm_changed = sync_worldmap_i18n(dry_run=args.dry_run)

        with open(os.path.join(PARTIALS_DIR, "navbar.html"), "r", encoding="utf-8") as f:
            nav_tpl = f.read()
        with open(os.path.join(PARTIALS_DIR, "footer.html"), "r", encoding="utf-8") as f:
            foot_tpl = f.read()

        rendered_nav = {l: render_partial(nav_tpl, l, locales[l]).strip() for l in LANGS}
        rendered_foot = {l: render_partial(foot_tpl, l, locales[l]).strip() for l in LANGS}

        crm_scanned, crm_updated = sync_crm_generated_pages(rendered_nav, rendered_foot, dry_run=args.dry_run)

        mode_tag = "[DRY-RUN] " if args.dry_run else ""
        print(f"{mode_tag}Synced {synced_loc} locale JSON files ({changed_loc} updated) | legal-translations.js: {'updated' if legal_changed else 'in sync'} | countries_i18n: {'updated' if geo_changed else 'in sync'} | worldmap_i18n: {'updated' if wm_changed else 'in sync'}")
        print(f"{mode_tag}CRM pages synced: {crm_updated}/{crm_scanned}")

        if args.compile_root:
            with open(os.path.join(PARTIALS_DIR, "lead-form.html"), "r", encoding="utf-8") as f:
                form_tpl = f.read()
            rendered_form = {l: render_partial(form_tpl, l, locales[l]) for l in LANGS}
            compiled, written = compile_src_pages(rendered_nav, rendered_foot, rendered_form, dry_run=args.dry_run)
            print(f"{mode_tag}Compiled {compiled} root pages ({written} updated)")

    qa_errors = run_qa_checks(programs_data, glossary_data, locales)
    if qa_errors:
        print(f"\n[QA FAILED] {len(qa_errors)} issue(s) found:")
        for err in qa_errors[:60]:
            print(f"  - {err}")
        if len(qa_errors) > 60:
            print(f"  ... and {len(qa_errors) - 60} more issue(s).")
        sys.exit(1)

    print("[QA PASSED] All locale parity, glossary, script-isolation, and zero-English checks passed.")


if __name__ == "__main__":
    main()
