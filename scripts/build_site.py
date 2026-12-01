#!/usr/bin/env python3
"""
Sharif Group - Unified Static Site Build, Partial Sync & QA Validator
---------------------------------------------------------------------
Single source of truth compiler:
  - src/locales/{en,ar,fa,zh}.json -> assets/locales/
  - src/pages/{en,ar,fa,zh}/... + src/partials/{navbar,footer,lead-form}.html -> public HTML
  - Syncs navbar & footer into CRM-generated blog/ and events/ pages
  - src/data/programs.json & glossary.json -> automated QA checks

Usage:
  python scripts/build_site.py             # Compile all pages + sync + run QA
  python scripts/build_site.py --dry-run   # Preview changes without writing
  python scripts/build_site.py --check     # Run QA checks only
"""

import argparse
import html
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

LANGS = ("en", "ar", "fa", "zh")
SKIP_DIRS = {
    "admin", "src", "scripts", "docs", "node_modules",
    "sharif-partners-demo", "Sharif-Webinars-Demo_1", ".git", ".vscode"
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
I18N_SPAN_RE = re.compile(
    r'(<([a-zA-Z0-9]+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)(.*?)(</\2>)',
    re.DOTALL
)
LEAD_FORM_TAG_RE = re.compile(r'\{\{LEAD_FORM:([a-zA-Z0-9_-]+)\}\}')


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


def detect_lang(rel_path):
    norm = rel_path.replace("\\", "/").lstrip("/")
    first = norm.split("/", 1)[0]
    return first if first in ("ar", "fa", "zh") else "en"


def apply_i18n_to_partial(template_html, locale_data, lang):
    if lang == "en":
        return template_html

    def _repl(match):
        open_tag, tag_name, key, inner, close_tag = match.groups()
        val = get_nested(locale_data, key)
        if not isinstance(val, str) or not val.strip():
            return match.group(0)
        if "<" in inner and ">" in inner:
            return match.group(0)
        return f"{open_tag}{html.escape(val, quote=False)}{close_tag}"

    out = I18N_SPAN_RE.sub(_repl, template_html)
    out = I18N_SPAN_RE.sub(_repl, out)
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
    for lang in LANGS:
        src = os.path.join(LOCALES_SRC_DIR, f"{lang}.json")
        dst = os.path.join(LOCALES_ASSETS_DIR, f"{lang}.json")
        if not os.path.exists(src):
            raise FileNotFoundError(f"Missing locale source: {src}")
        load_json(src)
        if not dry_run:
            shutil.copy2(src, dst)
        synced += 1
    return synced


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
    """Keep navbar & footer in sync on blog/ and events/ pages managed by PHP CRM."""
    scanned = 0
    updated = 0
    for full_path, rel_path in iter_public_html():
        norm = rel_path.replace("\\", "/")
        parts = norm.split("/")
        # Only touch blog/ and events/ here (other pages come from src/pages/)
        is_crm_dir = any(p in ("blog", "events", "webinars") for p in parts[:-1])
        if not is_crm_dir:
            continue
        scanned += 1
        lang = detect_lang(rel_path)
        with open(full_path, "r", encoding="utf-8") as f:
            orig = f.read()
        new = orig
        if HEADER_RE.search(new):
            new = HEADER_RE.sub(lambda _m: rendered_nav[lang], new, count=1)
        if FOOTER_RE.search(new):
            new = FOOTER_RE.sub(lambda _m: rendered_foot[lang], new, count=1)
        new = new.replace('href="assets/css/multilingual.css', 'href="/assets/css/multilingual.css')
        new = new.replace('src="imclogo.webp"', 'src="/imclogo.webp"')
        if new != orig:
            updated += 1
            if not dry_run:
                with open(full_path, "w", encoding="utf-8", newline="\n") as f:
                    f.write(new)
    return scanned, updated


def run_qa_checks(programs_data, glossary_data, locales):
    errors = []

    zh_json_raw = json.dumps(locales["zh"], ensure_ascii=False)
    for term, cfg in glossary_data.get("terms", {}).items():
        for bad in cfg.get("forbidden_zh", []):
            if bad in zh_json_raw:
                errors.append(f"[Glossary] Forbidden ZH term '{bad}' ({term}) found in src/locales/zh.json")

    for full_path, rel_path in iter_public_html():
        if detect_lang(rel_path) == "zh":
            norm_rel = rel_path.replace("\\", "/")
            with open(full_path, "r", encoding="utf-8", errors="ignore") as f:
                txt = f.read()
            for term, cfg in glossary_data.get("terms", {}).items():
                for bad in cfg.get("forbidden_zh", []):
                    if bad == "学费标准" and ("educationaladvisory" in norm_rel or "州内居民学费标准" in txt):
                        continue
                    if bad in txt:
                        errors.append(f"[Glossary] Forbidden ZH term '{bad}' ({term}) in {rel_path}")

    dom_cfg = next((p for p in programs_data.get("programs", []) if p.get("id") == "dominica"), None)
    if dom_cfg and dom_cfg.get("minInvestmentUSD") == 200000:
        dom_page = os.path.join(BASE_DIR, "programs/citizenshipbyinvestment/dominica/index.html")
        if os.path.exists(dom_page):
            with open(dom_page, "r", encoding="utf-8", errors="ignore") as f:
                txt = f.read()
            if "USD 100,000" in txt or "$100,000 Minimum" in txt:
                errors.append("[ProgramData] Stale Dominica USD 100,000 found in programs/citizenshipbyinvestment/dominica/index.html")

    return errors


def main():
    parser = argparse.ArgumentParser(description="Sharif Group Unified Static Build & QA")
    parser.add_argument("--dry-run", action="store_true", help="Preview changes without modifying files")
    parser.add_argument("--check", action="store_true", help="Run QA checks only")
    args = parser.parse_args()

    programs_data = load_json(os.path.join(DATA_DIR, "programs.json"))
    glossary_data = load_json(os.path.join(DATA_DIR, "glossary.json"))
    locales = {lang: load_json(os.path.join(LOCALES_SRC_DIR, f"{lang}.json")) for lang in LANGS}

    if not args.check:
        synced_loc = sync_locales(dry_run=args.dry_run)

        with open(os.path.join(PARTIALS_DIR, "navbar.html"), "r", encoding="utf-8") as f:
            navbar_raw = f.read().strip()
        with open(os.path.join(PARTIALS_DIR, "footer.html"), "r", encoding="utf-8") as f:
            footer_raw = f.read().strip()
        with open(os.path.join(PARTIALS_DIR, "lead-form.html"), "r", encoding="utf-8") as f:
            form_raw = f.read().strip()

        rendered_nav = {lang: render_partial(navbar_raw, lang, locales[lang]) for lang in LANGS}
        rendered_foot = {lang: render_partial(footer_raw, lang, locales[lang]) for lang in LANGS}
        rendered_form = {lang: render_partial(form_raw, lang, locales[lang]) for lang in LANGS}

        compiled, written = compile_src_pages(rendered_nav, rendered_foot, rendered_form, dry_run=args.dry_run)
        crm_scanned, crm_updated = sync_crm_generated_pages(rendered_nav, rendered_foot, dry_run=args.dry_run)

        mode_label = "[DRY-RUN]" if args.dry_run else "[BUILD]"
        print(
            f"{mode_label} Locales synced: {synced_loc} | "
            f"src/pages compiled: {compiled} (changed: {written}) | "
            f"CRM blog/events synced: {crm_scanned} (changed: {crm_updated})"
        )

    qa_errors = run_qa_checks(programs_data, glossary_data, locales)
    if qa_errors:
        print(f"[QA] Found {len(qa_errors)} issue(s):")
        for err in qa_errors[:25]:
            print("  -", err)
        sys.exit(1)
    else:
        print("[QA] All checks passed (0 glossary violations, 0 stale program data issues).")


if __name__ == "__main__":
    main()
