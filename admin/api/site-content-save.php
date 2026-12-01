<?php
/**
 * Sharif Group CMS - Save Site Content Draft
 * Method: POST
 */

require_once __DIR__ . '/site-content-lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'error' => 'Method not allowed. Only POST is accepted.'], 405);
}

requireAdminAuth();

$payload = [];
if (!empty($_POST['payload'])) {
    $dec = json_decode((string)$_POST['payload'], true);
    if (is_array($dec)) $payload = $dec;
}
if (empty($payload)) {
    $payload = getJsonBody();
}
$overrides = $payload['overrides'] ?? null;
if (!is_array($overrides)) {
    jsonResponse([
        'success' => false,
        'error'   => 'Invalid payload: overrides object is required. (method=' . ($_SERVER['REQUEST_METHOD'] ?? '') . ')'
    ], 400);
}

// Merge with existing draft so partial page saves never wipe other pages
$currentDraft = sgSiteLoadOverrides('draft');
foreach (SG_SITE_LANGS as $lang) {
    if (!isset($currentDraft[$lang]) || !is_array($currentDraft[$lang])) {
        $currentDraft[$lang] = [];
    }
    if (isset($overrides[$lang]) && is_array($overrides[$lang])) {
        foreach ($overrides[$lang] as $k => $v) {
            $k = trim((string)$k);
            if ($k === '') continue;
            if ($v === null || $v === '') {
                unset($currentDraft[$lang][$k]);
            } else {
                $currentDraft[$lang][$k] = (string)$v;
            }
        }
    }
}

$errors = sgSiteValidateOverrides($currentDraft);
if (!empty($errors)) {
    jsonResponse([
        'success' => false,
        'error'   => 'Validation failed: corrupted or glossary-forbidden text detected.',
        'details' => $errors
    ], 422);
}

if (!sgSiteSaveOverrides($currentDraft, 'draft')) {
    jsonResponse(['success' => false, 'error' => 'Failed to write draft cache atomically.'], 500);
}

jsonResponse([
    'success'  => true,
    'message'  => 'Draft saved successfully.',
    'saved_at' => date('Y-m-d H:i:s'),
    'draft'    => sgSiteAsJsonObjects($currentDraft)
]);
