<?php
/**
 * Sharif Group CMS - Rollback Site Content to Previous Snapshot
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
$versionId = isset($payload['version_id']) ? trim((string)$payload['version_id']) : '';
if ($versionId === '') {
    jsonResponse(['success' => false, 'error' => 'version_id is required.'], 400);
}

$snapshot = sgSiteGetHistorySnapshot($versionId);
if ($snapshot === null || !is_array($snapshot['overrides'] ?? null)) {
    jsonResponse(['success' => false, 'error' => 'Rollback snapshot not found.'], 404);
}

$restoredOverrides = $snapshot['overrides'];
$errors = sgSiteValidateOverrides($restoredOverrides);
if (!empty($errors)) {
    jsonResponse(['success' => false, 'error' => 'Snapshot failed validation.', 'details' => $errors], 422);
}

// Save current live state into history before rolling back so rollback itself is reversible
$currentLive = sgSiteLoadOverrides('live');
$currentPrograms = sgSiteReadJsonFile(SG_SITE_DATA_DIR . '/programs.json', []);
sgSiteRecordHistory($publisher, [
    'overrides' => $currentLive,
    'programs'  => $currentPrograms
], 'Pre-rollback backup before restoring ' . $versionId);

if (!empty($snapshot['programs']) && is_array($snapshot['programs'])) {
    sgSiteAtomicWriteJson(SG_SITE_DATA_DIR . '/programs.json', $snapshot['programs']);
}

if (!sgSiteSaveOverrides($restoredOverrides, 'draft') || !sgSiteSaveOverrides($restoredOverrides, 'live')) {
    jsonResponse(['success' => false, 'error' => 'Failed to restore snapshot.'], 500);
}
sgSiteSyncAssetsLocales($restoredOverrides);

jsonResponse([
    'success'     => true,
    'message'     => "Restored snapshot {$versionId} to draft and live.",
    'restored_id' => $versionId,
    'draft'       => sgSiteAsJsonObjects($restoredOverrides),
    'history'     => sgSiteListHistory()
]);
