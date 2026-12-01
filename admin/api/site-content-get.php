<?php
/**
 * Sharif Group CMS - Get Site Content, Programs & Rollback History
 * Method: GET
 */

require_once __DIR__ . '/site-content-lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(['success' => false, 'error' => 'Method not allowed. Only GET is accepted.'], 405);
}

requireAdminAuth();

$locales = [];
foreach (SG_SITE_LANGS as $lang) {
    $raw = sgSiteReadJsonFile(SG_SITE_LOCALES_DIR . '/' . $lang . '.json', []);
    $locales[$lang] = sgSiteFlattenLocale($raw);
}

$draft    = sgSiteLoadOverrides('draft');
$live     = sgSiteLoadOverrides('live');
$programs = sgSiteReadJsonFile(SG_SITE_DATA_DIR . '/programs.json', []);
$history  = sgSiteListHistory();

jsonResponse([
    'success'  => true,
    'langs'    => SG_SITE_LANGS,
    'locales'  => $locales,
    'draft'    => $draft,
    'live'     => $live,
    'programs' => $programs,
    'history'  => $history
]);
