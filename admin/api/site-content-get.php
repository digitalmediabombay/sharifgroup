<?php
/**
 * Sharif Group CMS - Get Site Content, Programs & Rollback History
 * Method: GET
 */

require_once __DIR__ . '/site-content-lib.php';

header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(['success' => false, 'error' => 'Method not allowed. Only GET is accepted.'], 405);
}

requireAdminAuth();

$catalog = sgSiteGetPageCatalog();
$pageId  = isset($_GET['page']) ? trim((string)$_GET['page']) : 'home';

$selectedPage = null;
foreach ($catalog as $entry) {
    if ($entry['id'] === $pageId) {
        $selectedPage = $entry;
        break;
    }
}
if ($selectedPage === null) {
    $selectedPage = $catalog[0];
    $pageId = $selectedPage['id'];
}

$locales = [];
$pageKeysByLang = [];
foreach (SG_SITE_LANGS as $lang) {
    $raw = sgSiteReadJsonFile(SG_SITE_LOCALES_DIR . '/' . $lang . '.json', []);
    $locales[$lang] = sgSiteFlattenLocale($raw);

    if (!empty($selectedPage['partial'])) {
        $htmlPath = SG_SITE_ROOT . '/src/partials/' . $selectedPage['partial'];
    } else {
        $htmlPath = SG_SITE_ROOT . '/src/pages/' . $lang . '/' . $selectedPage['rel'];
    }
    $extracted = sgSiteExtractPageKeys($htmlPath);
    if ($lang === 'en') {
        $pageKeys = array_keys($extracted);
    }
    $pageKeysByLang[$lang] = $extracted;
}

// Fill any key present on the HTML page that wasn't in locales/{lang}.json
foreach ($pageKeys as $k) {
    foreach (SG_SITE_LANGS as $lang) {
        if (!isset($locales[$lang][$k]) && isset($pageKeysByLang[$lang][$k])) {
            $locales[$lang][$k] = $pageKeysByLang[$lang][$k];
        }
    }
}

$draft    = sgSiteLoadOverrides('draft');
$live     = sgSiteLoadOverrides('live');
$programs = sgSiteReadJsonFile(SG_SITE_DATA_DIR . '/programs.json', []);
$history  = sgSiteListHistory();

jsonResponse([
    'success'   => true,
    'langs'     => SG_SITE_LANGS,
    'catalog'   => $catalog,
    'pageId'    => $pageId,
    'pageKeys'  => $pageKeys,
    'locales'   => $locales,
    'draft'     => sgSiteAsJsonObjects($draft),
    'live'      => sgSiteAsJsonObjects($live),
    'programs'  => $programs,
    'history'   => $history
]);
