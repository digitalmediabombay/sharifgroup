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
$isPartial = !empty($selectedPage['partial']);
foreach (SG_SITE_LANGS as $lang) {
    $raw = sgSiteReadJsonFile(SG_SITE_LOCALES_DIR . '/' . $lang . '.json', []);
    $locales[$lang] = sgSiteFlattenLocale($raw);

    if ($isPartial) {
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

// Include any keys present on AR/FA/ZH templates that EN didn't list so no editable copy is hidden
if (!$isPartial) {
    $seenKeys = array_flip($pageKeys);
    foreach (['ar', 'fa', 'zh'] as $otherLang) {
        foreach (array_keys($pageKeysByLang[$otherLang] ?? []) as $k) {
            if (!isset($seenKeys[$k])) {
                $seenKeys[$k] = true;
                $pageKeys[] = $k;
            }
        }
    }
}

// Align editor base copy with what visitors actually see on each rendered page:
// - Partials (navbar/footer) are rendered in AR/FA/ZH via src/locales/{lang}.json.
// - Full pages in src/pages/{lang}/ render their native HTML copy directly unless overridden.
foreach ($pageKeys as $k) {
    foreach (SG_SITE_LANGS as $lang) {
        if ($isPartial && $lang !== 'en') {
            if (!isset($locales[$lang][$k]) && isset($pageKeysByLang[$lang][$k])) {
                $locales[$lang][$k] = $pageKeysByLang[$lang][$k];
            }
        } else {
            if (isset($pageKeysByLang[$lang][$k]) && $pageKeysByLang[$lang][$k] !== '') {
                $locales[$lang][$k] = $pageKeysByLang[$lang][$k];
            }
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
