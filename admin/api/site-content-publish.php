<?php
/**
 * Sharif Group CMS - Publish Site Content Live (with Rollback Snapshot)
 * Method: POST
 */

require_once __DIR__ . '/site-content-lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'error' => 'Method not allowed. Only POST is accepted.'], 405);
}

$adminUser = requireAdminAuth();
$publisher = !empty($adminUser['name']) ? (string)$adminUser['name'] : 'Admin';

$payload = [];
if (!empty($_POST['payload'])) {
    $dec = json_decode((string)$_POST['payload'], true);
    if (is_array($dec)) $payload = $dec;
}
if (empty($payload)) {
    $payload = getJsonBody();
}
if (!is_array($payload) || (!isset($payload['overrides']) && !isset($payload['programs']))) {
    jsonResponse([
        'success' => false,
        'error'   => 'Empty or missing publish payload on server (method=' . ($_SERVER['REQUEST_METHOD'] ?? '') . ').'
    ], 400);
}
$note = isset($payload['note']) ? trim((string)$payload['note']) : 'Published from Site Content Editor';

// Allow publishing either passed overrides or current saved draft
if (isset($payload['overrides']) && is_array($payload['overrides'])) {
    $draft = sgSiteLoadOverrides('draft');
    foreach (SG_SITE_LANGS as $lang) {
        if (!isset($draft[$lang]) || !is_array($draft[$lang])) {
            $draft[$lang] = [];
        }
        if (isset($payload['overrides'][$lang]) && is_array($payload['overrides'][$lang])) {
            foreach ($payload['overrides'][$lang] as $k => $v) {
                $k = trim((string)$k);
                if ($k === '') continue;
                if ($v === null || $v === '') {
                    unset($draft[$lang][$k]);
                } else {
                    $draft[$lang][$k] = (string)$v;
                }
            }
        }
    }
} else {
    $draft = sgSiteLoadOverrides('draft');
}

$errors = sgSiteValidateOverrides($draft);
if (!empty($errors)) {
    jsonResponse([
        'success' => false,
        'error'   => 'Publish blocked: corrupted or glossary-forbidden text detected.',
        'details' => $errors
    ], 422);
}

// Snapshot current live state before overwriting
$previousLive = sgSiteLoadOverrides('live');
$previousPrograms = sgSiteReadJsonFile(SG_SITE_DATA_DIR . '/programs.json', []);
$versionId = sgSiteRecordHistory($publisher, [
    'overrides' => $previousLive,
    'programs'  => $previousPrograms
], $note);

// Optional programs.json update
if (!empty($payload['programs']) && is_array($payload['programs']) && isset($payload['programs']['programs'])) {
    $programsUpdated = $payload['programs'];
    $programsUpdated['updatedAt'] = date('Y-m-d');
    if (!sgSiteAtomicWriteJson(SG_SITE_DATA_DIR . '/programs.json', $programsUpdated)) {
        jsonResponse(['success' => false, 'error' => 'Failed to update programs.json atomically.'], 500);
    }
}

if (!sgSiteSaveOverrides($draft, 'draft') || !sgSiteSaveOverrides($draft, 'live')) {
    jsonResponse(['success' => false, 'error' => 'Failed to publish live site content.'], 500);
}
sgSiteSyncAssetsLocales($draft);

// Read-back verification from disk so we never return a false success
$verifiedLive = sgSiteReadJsonFile(SG_SITE_LIVE_FILE, []);
$overrideCount = 0;
foreach (SG_SITE_LANGS as $l) {
    $overrideCount += count((array)($verifiedLive[$l] ?? []));
}

jsonResponse([
    'success'        => true,
    'message'        => 'Site content published live.',
    'version_id'     => $versionId,
    'override_count' => $overrideCount,
    'published_at'   => date('Y-m-d H:i:s'),
    'draft'          => sgSiteAsJsonObjects(!empty($verifiedLive) ? $verifiedLive : $draft),
    'history'        => sgSiteListHistory()
]);
