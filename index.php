<?php
/**
 * Sharif Group - Clean PHP Front Controller & Template Renderer
 * Works on both cPanel/Apache (.htaccess) and local testing (`php -S localhost:8080 index.php`).
 */

declare(strict_types=1);

$baseDir = __DIR__;
$uriPath = rawurldecode(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');

// Strip subfolder prefix only when NOT in cli-server (e.g. Apache/XAMPP subdirectory)
if (php_sapi_name() !== 'cli-server') {
    $scriptDir = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');
    if ($scriptDir !== '' && $scriptDir !== '/' && strpos($uriPath, $scriptDir) === 0) {
        $uriPath = substr($uriPath, strlen($scriptDir)) ?: '/';
    }
}

// 1. When running under `php -S` built-in server, serve existing static files/dirs directly
// (except blog/ and events/ HTML routes so local dev mirrors Apache .htaccess SSR routing)
if (php_sapi_name() === 'cli-server') {
    $isBlogOrEventsHtml = (bool)preg_match('#^/(?:(?:ar|fa|zh)/)?(?:blog|events)(?:/.*)?$#i', $uriPath)
        && !preg_match('/\.(?:css|js|json|webp|png|jpe?g|gif|svg|ico|woff2?|ttf|mp4|xml|txt|php)$/i', $uriPath);
    $directFile = realpath($baseDir . str_replace('/', DIRECTORY_SEPARATOR, $uriPath));
    $realBase   = realpath($baseDir);
    if ($uriPath !== '/' && !$isBlogOrEventsHtml && $directFile !== false && $realBase !== false && strpos($directFile, $realBase) === 0) {
        if (is_file($directFile)) {
            $ext = strtolower(pathinfo($directFile, PATHINFO_EXTENSION));
            if ($ext === 'php') {
                chdir(dirname($directFile));
                require $directFile;
                exit;
            }
            $mimeMap = [
                'css'   => 'text/css; charset=UTF-8',
                'js'    => 'application/javascript; charset=UTF-8',
                'json'  => 'application/json; charset=UTF-8',
                'html'  => 'text/html; charset=UTF-8',
                'htm'   => 'text/html; charset=UTF-8',
                'svg'   => 'image/svg+xml',
                'webp'  => 'image/webp',
                'png'   => 'image/png',
                'jpg'   => 'image/jpeg',
                'jpeg'  => 'image/jpeg',
                'gif'   => 'image/gif',
                'ico'   => 'image/x-icon',
                'woff'  => 'font/woff',
                'woff2' => 'font/woff2',
                'ttf'   => 'font/ttf',
                'mp4'   => 'video/mp4',
                'xml'   => 'application/xml; charset=UTF-8',
                'xsl'   => 'text/xsl; charset=UTF-8',
                'txt'   => 'text/plain; charset=UTF-8',
            ];
            header('Content-Type: ' . ($mimeMap[$ext] ?? 'application/octet-stream'));
            header('Content-Length: ' . filesize($directFile));
            readfile($directFile);
            exit;
        }
        if (is_dir($directFile)) {
            $dirIndexHtml = $directFile . DIRECTORY_SEPARATOR . 'index.html';
            $dirIndexPhp  = $directFile . DIRECTORY_SEPARATOR . 'index.php';
            if (is_file($dirIndexHtml)) {
                header('Content-Type: text/html; charset=UTF-8');
                readfile($dirIndexHtml);
                exit;
            }
            if (is_file($dirIndexPhp)) {
                chdir($directFile);
                require $dirIndexPhp;
                exit;
            }
        }
    }
}

// 2. Resolve language and route path from URL
$trimmed = trim($uriPath, '/');
$segments = $trimmed === '' ? [] : explode('/', $trimmed);

$lang = 'en';
if (!empty($segments) && in_array($segments[0], ['ar', 'fa', 'zh'], true)) {
    $lang = array_shift($segments);
}

$subRoute = implode('/', $segments);

// Route static blog/ and events/ HTML through SSR overrides, or resolve template from src/pages/
$isStaticHtml = false;
if (preg_match('#^(?:events|blog)(?:/.*)?$#', $subRoute)) {
    $cleanSub  = preg_replace('#/index\.html$#', '', $subRoute);
    $candidate = $baseDir . ($lang === 'en' ? '' : '/' . $lang) . '/' . $cleanSub . '/index.html';
    if (!is_file($candidate) && strpos($cleanSub, 'events/') === 0) {
        $candidate = $baseDir . ($lang === 'en' ? '' : '/' . $lang) . '/events/index.html';
    }
    $pageFile = $candidate;
    $isStaticHtml = true;
} else {
    $pageFile = $baseDir . '/src/pages/' . $lang . '/' . ($subRoute === '' ? 'index.html' : $subRoute . '/index.html');
}

if (!is_file($pageFile)) {
    http_response_code(404);
    $notFound = $baseDir . '/404.html';
    if (is_file($notFound)) {
        readfile($notFound);
    } else {
        echo '404 Not Found';
    }
    exit;
}

// 3. Load locale, CRM overrides (live or authenticated ?preview=draft), & partials
$localePath = $baseDir . '/src/locales/' . $lang . '.json';
$localeData = is_file($localePath) ? json_decode((string)file_get_contents($localePath), true) : [];
if (!is_array($localeData)) {
    $localeData = [];
}

function sg_is_admin_preview(string $baseDir): bool {
    if (($_GET['preview'] ?? '') !== 'draft') {
        return false;
    }
    if (session_status() === PHP_SESSION_NONE) {
        @session_start();
    }
    if (!empty($_SESSION['sgcms_user']) && is_array($_SESSION['sgcms_user'])) {
        return true;
    }
    $tok = $_SERVER['HTTP_X_CMS_TOKEN'] ?? $_SERVER['HTTP_X_AUTH_TOKEN'] ?? '';
    if (!$tok && !empty($_SERVER['HTTP_AUTHORIZATION']) && preg_match('/Bearer\s+(.*)$/i', $_SERVER['HTTP_AUTHORIZATION'], $m)) {
        $tok = trim($m[1]);
    }
    if ($tok !== '') {
        $tokenFile = $baseDir . '/admin/api/.auth_tokens.json';
        if (is_file($tokenFile)) {
            $tokens = json_decode((string)file_get_contents($tokenFile), true);
            if (is_array($tokens) && isset($tokens[$tok])) {
                return true;
            }
        }
    }
    return false;
}

function sg_load_overrides(string $baseDir, string $lang, bool $isDraftPreview): array {
    $file = $baseDir . '/src/data/' . ($isDraftPreview ? 'site_overrides_draft.json' : 'site_overrides_live.json');
    if (!is_file($file)) {
        return [];
    }
    $raw = ltrim((string)file_get_contents($file), "\xEF\xBB\xBF");
    $dec = json_decode($raw, true);
    if (!is_array($dec) || !is_array($dec[$lang] ?? null)) {
        return [];
    }
    return $dec[$lang];
}

require_once __DIR__ . '/src/lib/i18n_html.php';

function sg_get_nested(array $data, string $dottedKey): ?string {
    return sg_i18n_get_nested($data, $dottedKey);
}

function sg_apply_i18n(string $html, array $localeData, array $overrides, bool $applyBase = false): string {
    return sg_i18n_apply($html, $localeData, $overrides, $applyBase);
}

function sg_render_partial(string $rawHtml, string $lang, array $localeData, array $overrides): string {
    $prefix = $lang === 'en' ? '' : '/' . $lang;
    $out = str_replace(
        ['{{LANG_PREFIX}}', '{{LANG_CODE_UPPER}}'],
        [$prefix, strtoupper($lang)],
        $rawHtml
    );

    // Mark active language in desktop dropdown & mobile drawer
    $out = str_replace('<li class="sg-lang-item is-current">', '<li class="sg-lang-item">', $out);
    $langHref = $lang === 'en' ? '/' : '/' . $lang . '/';
    $out = preg_replace(
        '/<li class="sg-lang-item">\s*(<a href="' . preg_quote($langHref, '/') . '" data-lang="' . $lang . '")/',
        '<li class="sg-lang-item is-current">' . "\n                            $1",
        $out
    ) ?? $out;

    $out = str_replace('class="sg-drawer-lang-btn is-active"', 'class="sg-drawer-lang-btn"', $out);
    $out = preg_replace(
        '/(<a href="' . preg_quote($langHref, '/') . '" class="sg-drawer-lang-btn)(" data-lang="' . $lang . '")/',
        '$1 is-active$2',
        $out
    ) ?? $out;

    return sg_apply_i18n($out, $localeData, $overrides, $lang !== 'en');
}

$isDraftPreview = sg_is_admin_preview($baseDir);
$overrides      = sg_load_overrides($baseDir, $lang, $isDraftPreview);

$pageHtml = (string)file_get_contents($pageFile);
$navbarRaw = (string)file_get_contents($baseDir . '/src/partials/navbar.html');
$footerRaw = (string)file_get_contents($baseDir . '/src/partials/footer.html');
$navbarHtml = sg_render_partial(trim($navbarRaw), $lang, $localeData, $overrides);
$footerHtml = sg_render_partial(trim($footerRaw), $lang, $localeData, $overrides);

if (!$isStaticHtml) {
    $formRaw  = (string)file_get_contents($baseDir . '/src/partials/lead-form.html');
    $formBase = sg_render_partial(trim($formRaw), $lang, $localeData, $overrides);

    $pageHtml = str_replace(['{{NAVBAR}}', '{{FOOTER}}'], [$navbarHtml, $footerHtml], $pageHtml);
    $pageHtml = preg_replace_callback(
        '/\{\{LEAD_FORM:([a-zA-Z0-9_-]+)\}\}/',
        fn($m) => str_replace('{{FORM_ID}}', $m[1], $formBase),
        $pageHtml
    ) ?? $pageHtml;
} else {
    // Sync static blog/ and events/ pages with canonical shared navbar (and blog Tailwind footer)
    // so live CRM overrides (e.g. nav.webinars) & menu updates apply uniformly even on cached/generated files.
    $headerDrawerRe = '#<header\b[^>]*\b(?:id="(?:main-header|siteHeader)"|class="[^"]*\bsite-header\b[^"]*")[^>]*>.*?</header>(?:\s*<nav\b[^>]*\b(?:id="sgDrawer"|class="[^"]*\bsg-drawer\b[^"]*")[^>]*>.*?</nav>)?#is';
    if (preg_match($headerDrawerRe, $pageHtml)) {
        $pageHtml = preg_replace_callback(
            $headerDrawerRe,
            fn() => $navbarHtml,
            $pageHtml,
            1
        ) ?? $pageHtml;
    }

    $blogFooterRe = '#<footer\b[^>]*\bclass="[^"]*\brelative\b[^"]*\btext-neutral-200\b[^"]*"[^>]*>.*?</footer>#is';
    if (preg_match($blogFooterRe, $pageHtml)) {
        $pageHtml = preg_replace_callback(
            $blogFooterRe,
            fn() => $footerHtml,
            $pageHtml,
            1
        ) ?? $pageHtml;
    }

    if (stripos($pageHtml, 'navbar.css') === false && stripos($pageHtml, '</head>') !== false) {
        $pageHtml = preg_replace(
            '#</head>#i',
            "<link rel=\"stylesheet\" href=\"/assets/css/navbar.css?v=20261201\" />\n</head>",
            $pageHtml,
            1
        ) ?? $pageHtml;
    }
    if (stripos($pageHtml, 'navbar.js') === false && stripos($pageHtml, '</body>') !== false) {
        $pageHtml = preg_replace(
            '#</body>#i',
            "<script src=\"/assets/js/navbar.js?v=20261201\"></script>\n</body>",
            $pageHtml,
            1
        ) ?? $pageHtml;
    }
}

// Apply server-side overrides across the entire page body (0ms flicker, SEO-ready)
$pageHtml = sg_apply_i18n($pageHtml, $localeData, $overrides, false);

$ssrLangJson = json_encode($lang);
$ssrOverridesJson = json_encode(
    (object)$overrides,
    JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
);
if ($ssrOverridesJson === false) {
    $ssrOverridesJson = '{}';
}
$pageHtml = str_replace(
    '</head>',
    "<script>window.SGCMS_SSR_ACTIVE=true;window.SGCMS_SSR_LANG={$ssrLangJson};window.SGCMS_SSR_OVERRIDES={$ssrOverridesJson};</script>\n</head>",
    $pageHtml
);

if ($isDraftPreview) {
    header('Cache-Control: no-store, no-cache, must-revalidate');
    $badge = '<div style="position:fixed;bottom:14px;left:14px;z-index:99999;background:#B38E5D;color:#111;font:700 11px/1 Inter,sans-serif;padding:8px 12px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,0.35);letter-spacing:0.08em;">DRAFT PREVIEW</div>';
    $pageHtml = str_replace('</body>', $badge . "\n</body>", $pageHtml);
}

header('Content-Type: text/html; charset=UTF-8');
if (!$isDraftPreview) {
    header('Cache-Control: no-cache, no-store, must-revalidate');
}
echo $pageHtml;
