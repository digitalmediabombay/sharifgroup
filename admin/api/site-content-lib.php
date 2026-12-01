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
 * Load overrides ('draft' or 'live') from MySQL if available, falling back to atomic JSON cache.
 */
function sgSiteLoadOverrides(string $mode = 'live'): array {
    $file = ($mode === 'draft') ? SG_SITE_DRAFT_FILE : SG_SITE_LIVE_FILE;
    $col  = ($mode === 'draft') ? 'draft_data' : 'live_data';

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

    $fromFile = sgSiteReadJsonFile($file, []);
    if (!empty($fromFile)) {
        return $fromFile;
    }
    return ['en' => [], 'ar' => [], 'fa' => [], 'zh' => []];
}

/**
 * Persist draft or live overrides to both MySQL and atomic JSON cache.
 */
function sgSiteSaveOverrides(array $overrides, string $mode = 'draft'): bool {
    $normalized = [];
    foreach (SG_SITE_LANGS as $l) {
        $normalized[$l] = is_array($overrides[$l] ?? null) ? $overrides[$l] : [];
    }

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
                $liveJson  = ($mode === 'live') ? $json : null;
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
