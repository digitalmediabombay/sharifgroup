<?php
/**
 * Sharif Group CMS - Restore Published & Draft Blogs from MySQL Snapshot
 * Safely recovers `sgcms_blog` from MySQL `cms_content` into disk JSON snapshots
 * and triggers SSG regeneration without overwriting other keys (like `sgcms_citizenship`).
 */

require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'error' => 'Method not allowed.'], 405);
}

startSecureSession();
requireAdminAuth();

$pdo = getDb(false);
$stmt = $pdo->prepare("SELECT draft_data, live_data FROM cms_content WHERE content_key = 'sgcms_blog' LIMIT 1");
$stmt->execute();
$row = $stmt->fetch();

if (!$row) {
    jsonResponse(['success' => false, 'error' => 'No sgcms_blog row found in MySQL cms_content table.'], 404);
}

$decodeList = function($raw) {
    if (!$raw) return [];
    $val = $raw;
    while (is_string($val)) {
        $trimmed = trim($val);
        if ($trimmed === '' || ($trimmed[0] !== '[' && $trimmed[0] !== '{')) break;
        $dec = json_decode($trimmed, true);
        if (json_last_error() !== JSON_ERROR_NONE) break;
        $val = $dec;
    }
    return is_array($val) ? $val : [];
};

$dbLiveBlogs  = $decodeList($row['live_data'] ?? '');
$dbDraftBlogs = $decodeList($row['draft_data'] ?? '');

$pubSnapshot   = readPublishedSnapshot();
$draftSnapshot = readDraftSnapshot();

$mergeBlogs = function(array $primary, array $secondary) {
    $byKey = [];
    $out = [];
    foreach ([$primary, $secondary] as $list) {
        foreach ($list as $item) {
            if (!is_array($item)) continue;
            $key = strtolower(trim((string)($item['id'] ?? ($item['slug'] ?? ''))));
            if ($key === '') continue;
            if (!isset($byKey[$key])) {
                $byKey[$key] = true;
                $out[] = $item;
            }
        }
    }
    return $out;
};

$mergedLive  = $mergeBlogs($dbLiveBlogs, is_array($pubSnapshot['sgcms_blog'] ?? null) ? $pubSnapshot['sgcms_blog'] : []);
$mergedDraft = $mergeBlogs($dbDraftBlogs, is_array($draftSnapshot['sgcms_blog'] ?? null) ? $draftSnapshot['sgcms_blog'] : []);

if (empty($mergedLive) && empty($mergedDraft)) {
    jsonResponse(['success' => false, 'error' => 'MySQL sgcms_blog arrays are empty.'], 404);
}

$pubSnapshot['sgcms_blog']   = $mergedLive;
$draftSnapshot['sgcms_blog'] = $mergedDraft;

$pubOk   = writePublishedSnapshot($pubSnapshot);
$draftOk = writeDraftSnapshot($draftSnapshot);

$rootDir = realpath(dirname(__DIR__, 2));
$ssgResult = null;
$hpResult = null;
$sitemapResult = null;

try {
    require_once __DIR__ . '/blog-regen.php';
    if (function_exists('regenerateBlogListings')) {
        $ssgResult = regenerateBlogListings($rootDir, $pubSnapshot);
    }
} catch (Throwable $e) {
    error_log('[RestoreBlogs SSG] ' . $e->getMessage());
}

try {
    require_once __DIR__ . '/homepage-regen.php';
    if (function_exists('regenerateHomepage')) {
        $hpResult = regenerateHomepage($rootDir, $pubSnapshot);
    }
} catch (Throwable $e) {
    error_log('[RestoreBlogs Homepage] ' . $e->getMessage());
}

try {
    $sitemapFile = $rootDir . '/sitemap.php';
    if (file_exists($sitemapFile)) {
        require_once $sitemapFile;
        if (function_exists('buildSitemapXml')) {
            $sitemapResult = buildSitemapXml($rootDir, true);
        }
    }
} catch (Throwable $e) {
    error_log('[RestoreBlogs Sitemap] ' . $e->getMessage());
}

$slugs = array_values(array_filter(array_map(function($b) {
    return $b['slug'] ?? ($b['id'] ?? '');
}, $mergedLive)));

jsonResponse([
    'success'                => true,
    'wrote_published_json'   => $pubOk,
    'wrote_draft_json'       => $draftOk,
    'db_live_count'          => count($dbLiveBlogs),
    'db_draft_count'         => count($dbDraftBlogs),
    'restored_live_count'    => count($mergedLive),
    'restored_draft_count'   => count($mergedDraft),
    'restored_slugs'         => $slugs,
    'ssg'                    => $ssgResult,
    'homepage'               => $hpResult,
    'sitemap'                => $sitemapResult
]);
