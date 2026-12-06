#!/usr/bin/env node
/**
 * Vercel Static Output Builder for Sharif Group
 * ---------------------------------------------
 * Mirrors index.php + src/lib/i18n_html.php SSR rendering into ./dist_vercel
 * so Vercel serves pure static HTML/assets cleanly (without raw PHP downloads).
 */

import fs from 'node:fs';
import path from 'node:path';

const BASE_DIR = process.cwd();
const OUT_DIR = path.join(BASE_DIR, 'dist_vercel');
const LANGS = ['en', 'ar', 'fa', 'zh'];

function readUtf8(filePath) {
  return fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
}

function loadJson(filePath, fallback = {}) {
  if (!fs.existsSync(filePath)) return fallback;
  try {
    const data = JSON.parse(readUtf8(filePath));
    return data && typeof data === 'object' ? data : fallback;
  } catch {
    return fallback;
  }
}

function getNested(data, dottedKey) {
  let cur = data;
  for (const part of dottedKey.split('.')) {
    if (cur && typeof cur === 'object' && !Array.isArray(cur) && Object.prototype.hasOwnProperty.call(cur, part)) {
      cur = cur[part];
    } else {
      return null;
    }
  }
  return typeof cur === 'string' ? cur : null;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findCloseTag(html, tag, startPos) {
  const re = new RegExp(`</?${escapeRegExp(tag)}\\b[^>]*>`, 'gi');
  re.lastIndex = startPos;
  let depth = 1;
  let match;
  while ((match = re.exec(html)) !== null) {
    const tok = match[0];
    const pos = match.index;
    if (tok[1] === '/') {
      depth--;
      if (depth === 0) {
        return [pos, pos + tok.length];
      }
    } else if (!tok.trimEnd().endsWith('/>')) {
      depth++;
    }
  }
  return null;
}

function escapeHtmlNoQuotes(val) {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function replaceInner(inner, val, hasOverride) {
  let suffix = '';
  let workInner = inner;
  let cleanVal = val;

  const starMatch = inner.match(/(<span[^>]*class="[^"]*text-red-500[^"]*"[^>]*>\s*\*\s*<\/span>)\s*$/);
  if (starMatch) {
    suffix = ' ' + starMatch[1];
    workInner = inner.slice(0, starMatch.index);
    cleanVal = cleanVal.replace(/\s*\*\s*$/u, '');
  }

  let escaped = escapeHtmlNoQuotes(cleanVal);
  if (cleanVal.includes('\n') && /<br\s*\/?>/i.test(workInner)) {
    escaped = escaped.replace(/\r\n|\n\r|\r|\n/g, (nl) => '<br>' + nl);
  }

  const aMatch = workInner.match(/^(\s*<a\b[^>]*>)(.*?)(<\/a>\s*)$/is);
  if (aMatch && !aMatch[2].includes('<')) {
    return aMatch[1] + escaped + aMatch[3] + suffix;
  }

  const spMatch = workInner.match(/^(\s*<span\b[^>]*>)(.*?)(<\/span>\s*)$/is);
  if (spMatch && !spMatch[2].includes('<')) {
    return spMatch[1] + escaped + spMatch[3] + suffix;
  }

  const iconMatch = workInner.match(/^(\s*(?:<i\b[^>]*>.*?<\/i>|<svg\b[^>]*>.*?<\/svg>)\s*)(.*)$/is);
  if (iconMatch && !iconMatch[2].includes('<')) {
    return iconMatch[1] + escaped + suffix;
  }

  if (!hasOverride && suffix === '' && workInner.includes('<') && workInner.includes('>')) {
    return null;
  }

  return escaped + suffix;
}

function applyI18nAttrs(html, localeData, overrides, applyBase = false) {
  const hasOverrides = overrides && Object.keys(overrides).length > 0;
  if (!applyBase && !hasOverrides) {
    return html;
  }

  const escapeAttrVal = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const attrPairs = [
    ['data-i18n-placeholder', 'placeholder'],
    ['data-i18n-label', 'label'],
  ];

  let out = html;
  for (const [dataAttr, targetAttr] of attrPairs) {
    const tagRe = new RegExp(`<([a-zA-Z0-9]+)\\b[^>]*\\b${dataAttr}="([^"]+)"[^>]*>`, 'g');
    out = out.replace(tagRe, (openTag, _tag, key) => {
      const hasOverride =
        overrides &&
        Object.prototype.hasOwnProperty.call(overrides, key) &&
        String(overrides[key]).trim() !== '';
      if (!hasOverride && !applyBase) return openTag;
      const val = hasOverride ? String(overrides[key]) : getNested(localeData, key);
      if (val === null || val.trim() === '') return openTag;
      const safeVal = escapeAttrVal(val);
      const targetRe = new RegExp(`(?<![a-zA-Z0-9_-])${targetAttr}="[^"]*"`, 's');
      if (targetRe.test(openTag)) {
        return openTag.replace(targetRe, `${targetAttr}="${safeVal}"`);
      }
      return openTag.replace(/\s*(\/?>)$/, ` ${targetAttr}="${safeVal}"$1`);
    });
  }
  return out;
}

function applyI18n(html, localeData, overrides, applyBase = false, applyAttrs = true) {
  const hasOverrides = overrides && Object.keys(overrides).length > 0;
  if (!applyBase && !hasOverrides) {
    return html;
  }

  if (applyAttrs) {
    html = applyI18nAttrs(html, localeData, overrides, applyBase);
  }

  const len = html.length;
  let out = '';
  let cursor = 0;
  const openTagRe = /<([a-zA-Z0-9]+)\b[^>]*\b(data-i18n(?:-html)?)="([^"]+)"[^>]*>/g;

  while (cursor < len) {
    openTagRe.lastIndex = cursor;
    const m = openTagRe.exec(html);
    if (!m) break;

    const openTag = m[0];
    const openPos = m.index;
    const tag = m[1];
    const attrName = m[2];
    const key = m[3];
    const innerPos = openPos + openTag.length;

    out += html.slice(cursor, openPos);

    if (openTag.trimEnd().endsWith('/>')) {
      out += openTag;
      cursor = innerPos;
      continue;
    }

    const close = findCloseTag(html, tag, innerPos);
    if (!close) {
      out += openTag;
      cursor = innerPos;
      continue;
    }

    const [closeStart, closeEnd] = close;
    const closeTag = html.slice(closeStart, closeEnd);
    const inner = html.slice(innerPos, closeStart);

    const hasOverride =
      overrides &&
      Object.prototype.hasOwnProperty.call(overrides, key) &&
      String(overrides[key]).trim() !== '';

    const nestedKeyRe = new RegExp(`\\bdata-i18n(?:-html)?="${escapeRegExp(key)}"`);
    if (nestedKeyRe.test(inner)) {
      out += openTag + applyI18n(inner, localeData, overrides, applyBase, false) + closeTag;
      cursor = closeEnd;
      continue;
    }

    if (!hasOverride && !applyBase) {
      out += openTag + applyI18n(inner, localeData, overrides, applyBase, false) + closeTag;
      cursor = closeEnd;
      continue;
    }

    const val = hasOverride ? String(overrides[key]) : getNested(localeData, key);
    if (val === null || val.trim() === '') {
      out += openTag + applyI18n(inner, localeData, overrides, applyBase, false) + closeTag;
      cursor = closeEnd;
      continue;
    }

    if (attrName === 'data-i18n-html') {
      out += openTag + val + closeTag;
    } else {
      const replaced = replaceInner(inner, val, hasOverride);
      if (replaced === null) {
        out += openTag + applyI18n(inner, localeData, overrides, applyBase, false) + closeTag;
      } else {
        out += openTag + replaced + closeTag;
      }
    }
    cursor = closeEnd;
  }

  if (cursor < len) {
    out += html.slice(cursor);
  }

  return out;
}

function renderPartial(rawHtml, lang, localeData, overrides) {
  const prefix = lang === 'en' ? '' : '/' + lang;
  let out = rawHtml
    .replaceAll('{{LANG_PREFIX}}', prefix)
    .replaceAll('{{LANG_CODE_UPPER}}', lang.toUpperCase());

  out = out.replaceAll('<li class="sg-lang-item is-current">', '<li class="sg-lang-item">');
  const langHref = lang === 'en' ? '/' : `/${lang}/`;
  const langItemRe = new RegExp(
    `<li class="sg-lang-item">\\s*(<a href="${escapeRegExp(langHref)}" data-lang="${lang}")`,
    'g'
  );
  out = out.replace(langItemRe, '<li class="sg-lang-item is-current">\n                            $1');

  out = out.replaceAll('class="sg-drawer-lang-btn is-active"', 'class="sg-drawer-lang-btn"');
  const drawerBtnRe = new RegExp(
    `(<a href="${escapeRegExp(langHref)}" class="sg-drawer-lang-btn)(" data-lang="${lang}")`,
    'g'
  );
  out = out.replace(drawerBtnRe, '$1 is-active$2');

  return applyI18n(out, localeData, overrides, lang !== 'en');
}

function encodeSafeScriptJson(obj) {
  return JSON.stringify(obj || {})
    .replace(/</g, '\\u003C')
    .replace(/>/g, '\\u003E')
    .replace(/&/g, '\\u0026')
    .replace(/'/g, '\\u0027');
}

function injectSsrScript(pageHtml, lang, overrides) {
  const ssrLangJson = JSON.stringify(lang);
  const ssrOverridesJson = encodeSafeScriptJson(overrides);
  const snippet = `<script>window.SGCMS_SSR_ACTIVE=true;window.SGCMS_SSR_LANG=${ssrLangJson};window.SGCMS_SSR_OVERRIDES=${ssrOverridesJson};</script>\n</head>`;
  return pageHtml.replace('</head>', snippet);
}

function copyTree(srcDir, dstDir, filterFn = null) {
  if (!fs.existsSync(srcDir)) return 0;
  let count = 0;
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (filterFn && !filterFn(srcPath, entry)) continue;
    if (entry.isDirectory()) {
      count += copyTree(srcPath, dstPath, filterFn);
    } else if (entry.isFile()) {
      fs.mkdirSync(path.dirname(dstPath), { recursive: true });
      fs.copyFileSync(srcPath, dstPath);
      count++;
    }
  }
  return count;
}

function main() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const liveOverridesAll = loadJson(path.join(BASE_DIR, 'src', 'data', 'site_overrides_live.json'), {});
  const locales = {};
  for (const lang of LANGS) {
    locales[lang] = loadJson(path.join(BASE_DIR, 'src', 'locales', `${lang}.json`), {});
  }

  // 1. Copy public root files
  const rootFiles = ['404.html', 'dashboard.html', 'favicon.ico', 'favicon.png', 'favicon.svg', 'robots.txt', 'sitemap.xml', 'sitemap.xsl'];
  for (const fn of rootFiles) {
    const src = path.join(BASE_DIR, fn);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(OUT_DIR, fn));
    }
  }

  // 2. Copy static assets & sync fresh locales
  const assetCount = copyTree(
    path.join(BASE_DIR, 'assets'),
    path.join(OUT_DIR, 'assets'),
    (p) => path.basename(p) !== 'tailwind-input.css'
  );
  for (const lang of LANGS) {
    const srcLoc = path.join(BASE_DIR, 'src', 'locales', `${lang}.json`);
    const dstLoc = path.join(OUT_DIR, 'assets', 'locales', `${lang}.json`);
    if (fs.existsSync(srcLoc)) {
      fs.mkdirSync(path.dirname(dstLoc), { recursive: true });
      fs.copyFileSync(srcLoc, dstLoc);
    }
  }

  // 3. Copy admin static UI files only (exclude admin/api PHP/JSON)
  const adminCount = copyTree(
    path.join(BASE_DIR, 'admin'),
    path.join(OUT_DIR, 'admin'),
    (p, entry) => {
      if (entry.isDirectory() && entry.name === 'api') return false;
      if (entry.isFile() && /\.(php|json)$/i.test(entry.name)) return false;
      return true;
    }
  );

  // 4. Compile all src/pages/{en,ar,fa,zh} templates
  const navbarRaw = readUtf8(path.join(BASE_DIR, 'src', 'partials', 'navbar.html')).trim();
  const footerRaw = readUtf8(path.join(BASE_DIR, 'src', 'partials', 'footer.html')).trim();
  const formRaw = readUtf8(path.join(BASE_DIR, 'src', 'partials', 'lead-form.html')).trim();

  let compiledCount = 0;
  const renderedPartialsByLang = {};
  for (const lang of LANGS) {
    const langDir = path.join(BASE_DIR, 'src', 'pages', lang);
    const localeData = locales[lang] || {};
    const overrides = liveOverridesAll[lang] && typeof liveOverridesAll[lang] === 'object' ? liveOverridesAll[lang] : {};

    const navbarHtml = renderPartial(navbarRaw, lang, localeData, overrides);
    const footerHtml = renderPartial(footerRaw, lang, localeData, overrides);
    const formBase = renderPartial(formRaw, lang, localeData, overrides);
    renderedPartialsByLang[lang] = { navbarHtml, footerHtml };

    if (!fs.existsSync(langDir)) continue;

    const walkPages = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walkPages(full);
          continue;
        }
        if (!entry.isFile() || !entry.name.endsWith('.html')) continue;

        const rel = path.relative(langDir, full);
        const outPath = lang === 'en' ? path.join(OUT_DIR, rel) : path.join(OUT_DIR, lang, rel);

        let pageHtml = readUtf8(full);
        pageHtml = pageHtml.replaceAll('{{NAVBAR}}', navbarHtml).replaceAll('{{FOOTER}}', footerHtml);
        pageHtml = pageHtml.replace(/\{\{LEAD_FORM:([a-zA-Z0-9_-]+)\}\}/g, (_, id) =>
          formBase.replaceAll('{{FORM_ID}}', id)
        );
        pageHtml = applyI18n(pageHtml, localeData, overrides, false);
        pageHtml = injectSsrScript(pageHtml, lang, overrides);

        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, pageHtml, 'utf8');
        compiledCount++;
      }
    };
    walkPages(langDir);
  }

  // 5. Copy blog/ & events/ (EN + AR/FA/ZH) and apply SSR overrides to HTML files
  let staticHtmlCount = 0;
  const editorialDirs = [
    ['blog', 'en'],
    ['events', 'en'],
    ['ar/blog', 'ar'],
    ['ar/events', 'ar'],
    ['fa/blog', 'fa'],
    ['fa/events', 'fa'],
    ['zh/blog', 'zh'],
    ['zh/events', 'zh'],
  ];

  for (const [relDir, lang] of editorialDirs) {
    const srcRoot = path.join(BASE_DIR, relDir);
    if (!fs.existsSync(srcRoot)) continue;
    const localeData = locales[lang] || {};
    const overrides = liveOverridesAll[lang] && typeof liveOverridesAll[lang] === 'object' ? liveOverridesAll[lang] : {};
    const { navbarHtml, footerHtml } = renderedPartialsByLang[lang];
    const headerDrawerRe = /<header\b[^>]*\b(?:id="(?:main-header|siteHeader)"|class="[^"]*\bsite-header\b[^"]*")[^>]*>[\s\S]*?<\/header>(?:\s*<nav\b[^>]*\b(?:id="sgDrawer"|class="[^"]*\bsg-drawer\b[^"]*")[^>]*>[\s\S]*?<\/nav>)?/i;
    const blogFooterRe = /<footer\b[^>]*\bclass="[^"]*\brelative\b[^"]*\btext-neutral-200\b[^"]*"[^>]*>[\s\S]*?<\/footer>/i;

    const walkEditorial = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const srcPath = path.join(dir, entry.name);
        const rel = path.relative(BASE_DIR, srcPath);
        const dstPath = path.join(OUT_DIR, rel);
        if (entry.isDirectory()) {
          walkEditorial(srcPath);
          continue;
        }
        if (!entry.isFile() || entry.name.endsWith('.php')) continue;
        fs.mkdirSync(path.dirname(dstPath), { recursive: true });
        if (entry.name.endsWith('.html')) {
          let html = readUtf8(srcPath);
          if (headerDrawerRe.test(html)) {
            html = html.replace(headerDrawerRe, () => navbarHtml);
          }
          if (blogFooterRe.test(html)) {
            html = html.replace(blogFooterRe, () => footerHtml);
          }
          if (!/navbar\.css/i.test(html) && /<\/head>/i.test(html)) {
            html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/assets/css/navbar.css?v=20261201" />\n</head>');
          }
          if (!/navbar\.js/i.test(html) && /<\/body>/i.test(html)) {
            html = html.replace(/<\/body>/i, '<script src="/assets/js/navbar.js?v=20261201"></script>\n</body>');
          }
          html = applyI18n(html, localeData, overrides, false);
          html = injectSsrScript(html, lang, overrides);
          fs.writeFileSync(dstPath, html, 'utf8');
          staticHtmlCount++;
        } else {
          fs.copyFileSync(srcPath, dstPath);
        }
      }
    };
    walkEditorial(srcRoot);
  }

  console.log(
    `[build-vercel] Built dist_vercel: ${compiledCount} src/pages HTML, ${staticHtmlCount} blog/events HTML, ${assetCount} assets, ${adminCount} admin UI files.`
  );
}

main();
