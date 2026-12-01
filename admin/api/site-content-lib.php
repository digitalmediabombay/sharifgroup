<?php
/**
 * Sharif Group CMS - Site Content Storage, Atomic Cache & Validation Core (Phase 1)
 */

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/translate_sync.php';

define('SG_SITE_ROOT', dirname(dirname(__DIR__)));
define('SG_SITE_DATA_DIR', SG_SITE_ROOT . '/src/data');
define('SG_SITE_LOCALES_DIR', SG_SITE_ROOT . '/src/locales');
define('SG_SITE_DRAFT_FILE', SG_SITE_DATA_DIR . '/site_overrides_draft.json');
define('SG_SITE_LIVE_FILE', SG_SITE_DATA_DIR . '/site_overrides_live.json');
define('SG_SITE_HISTORY_FILE', SG_SITE_DATA_DIR . '/site_overrides_history.json');
define('SG_SITE_CONTENT_KEY', 'sgcms_site_overrides');
define('SG_SITE_LANGS', ['en', 'ar', 'fa', 'zh']);

/**
 * Atomic JSON file write (temp file + rename) to prevent partial/corrupt files.
 */
function sgSiteAtomicWriteJson(string $path, array $data): bool {
    $dir = dirname($path);
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    if ($json === false) {
        return false;
    }
    $tmp = $path . '.tmp.' . getmypid() . '.' . uniqid('', true);
    if (@file_put_contents($tmp, $json . "\n", LOCK_EX) === false) {
        @unlink($tmp);
        return false;
    }
    if (!@rename($tmp, $path)) {
        // Windows fallback if destination is briefly locked
        @unlink($path);
        if (!@rename($tmp, $path)) {
            @unlink($tmp);
            return false;
        }
    }
    return true;
}

/**
 * Read JSON file safely as associative array.
 */
function sgSiteReadJsonFile(string $path, array $default = []): array {
    if (!is_file($path)) {
        return $default;
    }
    $raw = @file_get_contents($path);
    if ($raw === false || trim($raw) === '') {
        return $default;
    }
    $raw = ltrim($raw, "\xEF\xBB\xBF");
    $dec = json_decode($raw, true);
    return is_array($dec) ? $dec : $default;
}

/**
 * Ensure rollback history table exists when MySQL is available.
 */
function sgSiteEnsureHistoryTable(?PDO $pdo): void {
    if (!$pdo) return;
    try {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS cms_site_history (
                id INT(11) NOT NULL AUTO_INCREMENT,
                version_id VARCHAR(64) COLLATE utf8mb4_unicode_ci NOT NULL,
                publisher VARCHAR(120) COLLATE utf8mb4_unicode_ci NOT NULL,
                note VARCHAR(255) COLLATE utf8mb4_unicode_ci DEFAULT '',
                snapshot_json LONGTEXT COLLATE utf8mb4_unicode_ci NOT NULL,
                created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
                UNIQUE KEY version_id (version_id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");
    } catch (Throwable $e) {
        error_log('[SiteContent History Table Warning] ' . $e->getMessage());
    }
}

/**
 * Validate overrides against mojibake and glossary.json forbidden_zh rules.
 * Returns array of error strings (empty = valid).
 */
function sgSiteValidateOverrides(array $overrides): array {
    $errors = [];
    $glossary = sgSiteReadJsonFile(SG_SITE_DATA_DIR . '/glossary.json', []);
    $terms = is_array($glossary['terms'] ?? null) ? $glossary['terms'] : [];

    foreach ($overrides as $lang => $langMap) {
        if (!in_array($lang, SG_SITE_LANGS, true)) {
            $errors[] = "Unsupported language key: {$lang}";
            continue;
        }
        if (!is_array($langMap)) {
            $errors[] = "Language payload for '{$lang}' must be an object.";
            continue;
        }
        foreach ($langMap as $i18nKey => $val) {
            if (!is_string($val)) {
                $errors[] = "Value for {$lang}.{$i18nKey} must be a string.";
                continue;
            }
            if ($val !== '' && function_exists('isMojibakeString') && isMojibakeString($val)) {
                $errors[] = "Corrupted/mojibake characters detected in {$lang}.{$i18nKey}.";
            }
            if ($lang === 'zh' && $val !== '') {
                foreach ($terms as $termName => $cfg) {
                    foreach ((array)($cfg['forbidden_zh'] ?? []) as $bad) {
                        if ($bad === '学费标准' && (stripos($i18nKey, 'edu') !== false || strpos($val, '州内居民学费标准') !== false)) {
                            continue;
                        }
                        if ($bad !== '' && strpos($val, $bad) !== false) {
                            $errors[] = "Glossary violation in zh.{$i18nKey}: forbidden term '{$bad}' ({$termName}).";
                        }
                    }
                }
            }
        }
    }
    return $errors;
}

/**
 * Load overrides ('draft' or 'live') from atomic JSON cache first, falling back to MySQL.
 * Prevents stale MySQL rows from masking freshly written atomic JSON files.
 */
function sgSiteLoadOverrides(string $mode = 'live'): array {
    $file = ($mode === 'draft') ? SG_SITE_DRAFT_FILE : SG_SITE_LIVE_FILE;
    $col  = ($mode === 'draft') ? 'draft_data' : 'live_data';

    $fromFile = sgSiteReadJsonFile($file, []);
    if (!empty($fromFile)) {
        return $fromFile;
    }

    $pdo = getDb(true);
    if ($pdo) {
        try {
            $stmt = $pdo->prepare("SELECT {$col} FROM cms_content WHERE content_key = ? LIMIT 1");
            $stmt->execute([SG_SITE_CONTENT_KEY]);
            $row = $stmt->fetch();
            if ($row && !empty($row[$col])) {
                $dec = json_decode($row[$col], true);
                if (is_array($dec)) {
                    return $dec;
                }
            }
        } catch (Throwable $e) {
            error_log('[SiteContent Load Warning] ' . $e->getMessage());
        }
    }

    return ['en' => [], 'ar' => [], 'fa' => [], 'zh' => []];
}

/**
 * Ensure every language map serializes as a JSON object ({}), never an empty JSON array ([]).
 */
function sgSiteAsJsonObjects(array $overrides): array {
    $out = [];
    foreach (SG_SITE_LANGS as $l) {
        $map = is_array($overrides[$l] ?? null) ? $overrides[$l] : [];
        $out[$l] = (object)$map;
    }
    return $out;
}

/**
 * Persist draft or live overrides to both MySQL and atomic JSON cache.
 */
function sgSiteSaveOverrides(array $overrides, string $mode = 'draft'): bool {
    $normalized = sgSiteAsJsonObjects($overrides);

    $file = ($mode === 'draft') ? SG_SITE_DRAFT_FILE : SG_SITE_LIVE_FILE;
    if (!sgSiteAtomicWriteJson($file, $normalized)) {
        return false;
    }

    $pdo = getDb(true);
    if ($pdo) {
        try {
            $json = json_encode($normalized, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            $stmt = $pdo->prepare("SELECT id FROM cms_content WHERE content_key = ? LIMIT 1");
            $stmt->execute([SG_SITE_CONTENT_KEY]);
            $exists = $stmt->fetch();

            if ($exists) {
                if ($mode === 'draft') {
                    $up = $pdo->prepare("UPDATE cms_content SET draft_data = ?, updated_at = NOW() WHERE content_key = ?");
                    $up->execute([$json, SG_SITE_CONTENT_KEY]);
                } else {
                    $up = $pdo->prepare("UPDATE cms_content SET live_data = ?, published_at = NOW(), updated_at = NOW() WHERE content_key = ?");
                    $up->execute([$json, SG_SITE_CONTENT_KEY]);
                }
            } else {
                $draftJson = $json;
                $liveJson  = ($mode === 'live') ? $json : json_encode(['en' => [], 'ar' => [], 'fa' => [], 'zh' => []]);
                $pubAt     = ($mode === 'live') ? date('Y-m-d H:i:s') : null;
                $ins = $pdo->prepare("INSERT INTO cms_content (content_key, draft_data, live_data, published_at) VALUES (?, ?, ?, ?)");
                $ins->execute([SG_SITE_CONTENT_KEY, $draftJson, $liveJson, $pubAt]);
            }
        } catch (Throwable $e) {
            error_log('[SiteContent DB Save Warning] ' . $e->getMessage());
        }
    }
    return true;
}

/**
 * Record a publish snapshot for 1-click rollback (keeps last 20 versions).
 */
function sgSiteRecordHistory(string $publisher, array $snapshot, string $note = ''): string {
    $versionId = 'v_' . date('Ymd_His') . '_' . substr(bin2hex(random_bytes(3)), 0, 6);
    $entry = [
        'version_id' => $versionId,
        'publisher'  => $publisher,
        'note'       => $note,
        'created_at' => date('Y-m-d H:i:s'),
        'snapshot'   => $snapshot
    ];

    $history = sgSiteReadJsonFile(SG_SITE_HISTORY_FILE, []);
    array_unshift($history, $entry);
    $history = array_slice($history, 0, 20);
    sgSiteAtomicWriteJson(SG_SITE_HISTORY_FILE, $history);

    $pdo = getDb(true);
    if ($pdo) {
        sgSiteEnsureHistoryTable($pdo);
        try {
            $stmt = $pdo->prepare("INSERT INTO cms_site_history (version_id, publisher, note, snapshot_json) VALUES (?, ?, ?, ?)");
            $stmt->execute([
                $versionId,
                $publisher,
                $note,
                json_encode($snapshot, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
            ]);
        } catch (Throwable $e) {
            error_log('[SiteContent History Insert Warning] ' . $e->getMessage());
        }
    }

    return $versionId;
}

/**
 * List available rollback versions (metadata only).
 */
function sgSiteListHistory(): array {
    $pdo = getDb(true);
    if ($pdo) {
        sgSiteEnsureHistoryTable($pdo);
        try {
            $stmt = $pdo->query("SELECT version_id, publisher, note, created_at FROM cms_site_history ORDER BY id DESC LIMIT 20");
            $rows = $stmt ? $stmt->fetchAll() : [];
            if (!empty($rows)) {
                return $rows;
            }
        } catch (Throwable $e) {
            error_log('[SiteContent History List Warning] ' . $e->getMessage());
        }
    }

    $history = sgSiteReadJsonFile(SG_SITE_HISTORY_FILE, []);
    return array_map(function ($item) {
        return [
            'version_id' => $item['version_id'] ?? '',
            'publisher'  => $item['publisher'] ?? 'Admin',
            'note'       => $item['note'] ?? '',
            'created_at' => $item['created_at'] ?? ''
        ];
    }, $history);
}

/**
 * Find a specific rollback snapshot by version_id.
 */
function sgSiteGetHistorySnapshot(string $versionId): ?array {
    $pdo = getDb(true);
    if ($pdo) {
        sgSiteEnsureHistoryTable($pdo);
        try {
            $stmt = $pdo->prepare("SELECT snapshot_json FROM cms_site_history WHERE version_id = ? LIMIT 1");
            $stmt->execute([$versionId]);
            $row = $stmt->fetch();
            if ($row && !empty($row['snapshot_json'])) {
                $dec = json_decode($row['snapshot_json'], true);
                if (is_array($dec)) {
                    return $dec;
                }
            }
        } catch (Throwable $e) {
            error_log('[SiteContent History Fetch Warning] ' . $e->getMessage());
        }
    }

    $history = sgSiteReadJsonFile(SG_SITE_HISTORY_FILE, []);
    foreach ($history as $item) {
        if (($item['version_id'] ?? '') === $versionId && is_array($item['snapshot'] ?? null)) {
            return $item['snapshot'];
        }
    }
    return null;
}

/**
 * Flatten nested locale array into dotted key => string map.
 */
function sgSiteFlattenLocale(array $arr, string $prefix = ''): array {
    $out = [];
    foreach ($arr as $k => $v) {
        $fullKey = $prefix === '' ? (string)$k : $prefix . '.' . $k;
        if (is_array($v)) {
            $out += sgSiteFlattenLocale($v, $fullKey);
        } elseif (is_string($v)) {
            $out[$fullKey] = $v;
        }
    }
    return $out;
}

/**
 * Page catalog for Admin UI (maps clean page IDs to actual src/pages/ files).
 */
function sgSiteGetPageCatalog(): array {
    return [
        ['id' => 'home', 'group' => 'Core Pages', 'label' => 'Home Page', 'rel' => 'index.html'],
        ['id' => 'navbar', 'group' => 'Shared Chrome', 'label' => 'Navbar & Mega Menu', 'partial' => 'navbar.html'],
        ['id' => 'footer', 'group' => 'Shared Chrome', 'label' => 'Footer & Legal Links', 'partial' => 'footer.html'],
        ['id' => 'cbi-all', 'group' => 'Citizenship Programs', 'label' => 'All Citizenship Programs', 'rel' => 'citizenshipbyinvestment/index.html'],
        ['id' => 'cbi-dominica', 'group' => 'Citizenship Programs', 'label' => 'Dominica', 'rel' => 'programs/citizenshipbyinvestment/dominica/index.html'],
        ['id' => 'cbi-stkitts', 'group' => 'Citizenship Programs', 'label' => 'St. Kitts & Nevis', 'rel' => 'programs/citizenshipbyinvestment/stkitts/index.html'],
        ['id' => 'cbi-antigua', 'group' => 'Citizenship Programs', 'label' => 'Antigua & Barbuda', 'rel' => 'programs/citizenshipbyinvestment/antiguaandbarbuda/index.html'],
        ['id' => 'cbi-stlucia', 'group' => 'Citizenship Programs', 'label' => 'Saint Lucia', 'rel' => 'programs/citizenshipbyinvestment/stlucia/index.html'],
        ['id' => 'cbi-grenada', 'group' => 'Citizenship Programs', 'label' => 'Grenada', 'rel' => 'programs/citizenshipbyinvestment/grenada/index.html'],
        ['id' => 'cbi-vanuatu', 'group' => 'Citizenship Programs', 'label' => 'Vanuatu', 'rel' => 'programs/citizenshipbyinvestment/vanuatu/index.html'],
        ['id' => 'cbi-saotome', 'group' => 'Citizenship Programs', 'label' => 'São Tomé & Príncipe', 'rel' => 'programs/citizenshipbyinvestment/sao-tome-and-principe/index.html'],
        ['id' => 'cbi-nauru', 'group' => 'Citizenship Programs', 'label' => 'Republic of Nauru', 'rel' => 'programs/citizenshipbyinvestment/nauru/index.html'],
        ['id' => 'rbi-all', 'group' => 'Residency Programs', 'label' => 'All Residency Programs', 'rel' => 'residencybyinvestment/index.html'],
        ['id' => 'rbi-portugal', 'group' => 'Residency Programs', 'label' => 'Portugal Golden Visa', 'rel' => 'programs/residencybyinvestment/portugal/index.html'],
        ['id' => 'rbi-greece', 'group' => 'Residency Programs', 'label' => 'Greece Golden Visa', 'rel' => 'programs/residencybyinvestment/greece/index.html'],
        ['id' => 'rbi-panama', 'group' => 'Residency Programs', 'label' => 'Panama Golden Visa', 'rel' => 'programs/residencybyinvestment/panama/index.html'],
        ['id' => 'rbi-uae', 'group' => 'Residency Programs', 'label' => 'UAE Golden Visa', 'rel' => 'programs/residencybyinvestment/uae/index.html'],
        ['id' => 'aboutus', 'group' => 'Company & Services', 'label' => 'About Us', 'rel' => 'aboutus/index.html'],
        ['id' => 'about-founder', 'group' => 'Company & Services', 'label' => 'About Founder (Ali Sharif)', 'rel' => 'about-founder/index.html'],
        ['id' => 'realestate', 'group' => 'Company & Services', 'label' => 'Real Estate Advisory', 'rel' => 'realestate/index.html'],
        ['id' => 'educationaladvisory', 'group' => 'Company & Services', 'label' => 'Educational Advisory', 'rel' => 'educationaladvisory/index.html'],
        ['id' => 'eligibilitychecker', 'group' => 'Company & Services', 'label' => 'Eligibility Checker', 'rel' => 'eligibilitychecker/index.html'],
        ['id' => 'contact', 'group' => 'Company & Services', 'label' => 'Contact Us', 'rel' => 'contact/index.html'],
        ['id' => 'partners', 'group' => 'Company & Services', 'label' => 'Become a Partner', 'rel' => 'partners/index.html'],
        ['id' => 'socialresp', 'group' => 'Company & Services', 'label' => 'Social Responsibility', 'rel' => 'socialresponsibility/index.html'],
        ['id' => 'privacy', 'group' => 'Legal Pages', 'label' => 'Privacy Policy', 'rel' => 'privacypolicy/index.html'],
        ['id' => 'terms', 'group' => 'Legal Pages', 'label' => 'Terms of Use', 'rel' => 'termsofuse/index.html'],
        ['id' => 'cookie', 'group' => 'Legal Pages', 'label' => 'Cookie Policy', 'rel' => 'cookiepolicy/index.html'],
    ];
}

/**
 * Extract ordered unique data-i18n keys + fallback inner text from an HTML template.
 */
function sgSiteExtractPageKeys(string $htmlPath): array {
    if (!is_file($htmlPath)) return [];
    $html = (string)file_get_contents($htmlPath);
    $keys = [];
    if (preg_match_all('/<([a-zA-Z0-9]+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>(.*?)<\/\1>/s', $html, $matches, PREG_SET_ORDER)) {
        foreach ($matches as $m) {
            $k = trim($m[2]);
            if ($k === '' || isset($keys[$k])) continue;
            $text = trim(preg_replace('/\s+/', ' ', strip_tags($m[3])));
            $keys[$k] = $text;
        }
    }
    return $keys;
}

/**
 * Set a dotted key inside a nested array.
 */
function sgSiteSetNested(array &$arr, string $dottedKey, string $val): void {
    $parts = explode('.', $dottedKey);
    $cur = &$arr;
    $last = count($parts) - 1;
    foreach ($parts as $i => $p) {
        if ($i === $last) {
            $cur[$p] = $val;
        } else {
            if (!isset($cur[$p]) || !is_array($cur[$p])) {
                $cur[$p] = [];
            }
            $cur = &$cur[$p];
        }
    }
}

/**
 * Merge live overrides into assets/locales/{lang}.json so client-side language-switcher.js
 * stays 100% in sync with server-rendered HTML.
 */
function sgSiteSyncAssetsLocales(array $liveOverrides): void {
    $assetsLocDir = SG_SITE_ROOT . '/assets/locales';
    foreach (SG_SITE_LANGS as $lang) {
        $baseLocale = sgSiteReadJsonFile(SG_SITE_LOCALES_DIR . '/' . $lang . '.json', []);
        foreach ((array)($liveOverrides[$lang] ?? []) as $k => $v) {
            if (is_string($v) && $v !== '') {
                sgSiteSetNested($baseLocale, (string)$k, $v);
            }
        }
        sgSiteAtomicWriteJson($assetsLocDir . '/' . $lang . '.json', $baseLocale);
    }
}
