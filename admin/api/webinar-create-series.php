<?php
/**
 * Sharif Group CMS - Create Webinar Series & Multi-Session Studio API
 *
 * Supports both:
 *  - New Blank N-Session Multilingual Studio payloads (series_meta + locales.{en,ar,fa,zh})
 *  - Legacy flat wizard payloads (backward-compatible)
 *
 * Actions:
 *  - stage    : Save work-in-progress series draft cleanly to data/sgcms_series_catalog.json
 *  - activate : Archive outgoing live series, snapshot history, publish new N sessions & shells live
 */

require_once __DIR__ . '/webinar-lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    jsonResponse(['error' => 'Method not allowed. Only POST is accepted.'], 405);
}

startSecureSession();
$adminUser = requireAdminAuth();
$publisher = !empty($adminUser['name']) ? (string)$adminUser['name'] : (!empty($adminUser['email']) ? (string)$adminUser['email'] : 'Admin');

$body = getJsonBody();
if (empty($body) || !is_array($body)) {
    jsonResponse(['success' => false, 'error' => 'Invalid request payload.'], 400);
}

$action = strtolower(trim((string)($body['action'] ?? 'stage')));
if (!in_array($action, ['activate', 'stage'], true)) {
    $action = 'stage';
}

$seriesInput = $body['series'] ?? [];
$sessionsInput = $body['sessions'] ?? [];

if (!is_array($seriesInput) || empty($seriesInput)) {
    jsonResponse(['success' => false, 'error' => 'Series metadata is required.'], 400);
}
if (!is_array($sessionsInput) || empty($sessionsInput)) {
    jsonResponse(['success' => false, 'error' => 'At least one session is required.'], 400);
}

// ── 1. VALIDATE SERIES METADATA ──────────────────────────────────────────
$seriesName = trim((string)($seriesInput['series_name'] ?? ''));
if ($seriesName === '') {
    jsonResponse(['success' => false, 'error' => 'Series title/name is required.'], 400);
}

$seriesId = sgWebSlugify((string)($seriesInput['series_id'] ?? ''), sgWebSlugify($seriesName, 'series-' . time()));
$seriesId = preg_replace('/[^a-z0-9_-]/', '', $seriesId) ?: ('series-' . time());

$category = trim((string)($seriesInput['category'] ?? 'Citizenship')) ?: 'Citizenship';
$subcategory = strtolower(trim((string)($seriesInput['subcategory'] ?? 'grenada'))) ?: 'grenada';
$primaryLang = strtolower(trim((string)($seriesInput['primary_language'] ?? 'en')));
if (!in_array($primaryLang, SG_WEB_LANGS, true)) {
    $primaryLang = 'en';
}

$sessionCount = max(1, min(10, (int)($seriesInput['session_count'] ?? count($sessionsInput))));
if (count($sessionsInput) > $sessionCount) {
    $sessionsInput = array_slice($sessionsInput, 0, $sessionCount);
}

$rawSeriesMeta = is_array($body['series_meta'] ?? null) ? $body['series_meta'] : [];
if (empty($rawSeriesMeta['series_name'])) {
    $rawSeriesMeta['series_name'] = $seriesName;
}
if (empty($rawSeriesMeta['category'])) $rawSeriesMeta['category'] = $category;
if (empty($rawSeriesMeta['subcategory'])) $rawSeriesMeta['subcategory'] = $subcategory;
$seriesMeta = sgWebSanitizeSeriesMeta($rawSeriesMeta, $seriesId);

// ── 2. PROCESS AND VALIDATE EACH SESSION ────────────────────────────────
$processedSessions = [];
$seenSlugs = [];
$validationErrors = [];

foreach ($sessionsInput as $idx => $sInput) {
    if (!is_array($sInput)) $sInput = [];
    $sNo = (int)($sInput['session_no'] ?? ($idx + 1));
    if ($sNo < 1) $sNo = $idx + 1;
    $sId = trim((string)($sInput['id'] ?? ('WEB' . str_pad((string)$sNo, 2, '0', STR_PAD_LEFT))));

    $isMultilingualStructured = isset($sInput['locales']) || isset($sInput['en']) || isset($sInput['fa']) || isset($sInput['ar']) || isset($sInput['zh']);

    if ($isMultilingualStructured) {
        // Blank-form Multilingual Studio mode: keep each locale independent (no EN->AR/ZH copy clobber)
        $srcLocales = is_array($sInput['locales'] ?? null) ? $sInput['locales'] : $sInput;
        $localeBlocks = [];
        foreach (SG_WEB_LANGS as $lg) {
            $localeBlocks[$lg] = sgWebSanitizeLocaleBlock($srcLocales[$lg] ?? []);
        }

        $rawSlug = trim((string)($sInput['slug'] ?? ''));
        $fallbackSlugSource = $localeBlocks['en']['title'] ?: ($seriesId . '-session-' . $sNo);
        $slug = sgWebSlugify($rawSlug, $action === 'stage' ? sgWebSlugify($fallbackSlugSource, $seriesId . '-session-' . $sNo) : '');

        if ($action === 'activate') {
            if ($slug === '') {
                $validationErrors[] = "Session {$sNo}: URL slug is required before launching live.";
            } elseif (!preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug)) {
                $validationErrors[] = "Session {$sNo}: slug '{$slug}' may only contain lowercase letters, digits, and hyphens.";
            } elseif (isset($seenSlugs[$slug])) {
                $validationErrors[] = "Duplicate slug detected: '{$slug}'.";
            }

            $hasAnyTitle = false;
            foreach (SG_WEB_LANGS as $lg) {
                if ($localeBlocks[$lg]['title'] !== '') {
                    $hasAnyTitle = true;
                    break;
                }
            }
            if (!$hasAnyTitle) {
                $validationErrors[] = "Session {$sNo}: enter a title in at least one language before launching live.";
            }
        }
        if ($slug !== '' && isset($seenSlugs[$slug])) {
            $slug = $slug . '-' . $sNo;
        }
        if ($slug !== '') {
            $seenSlugs[$slug] = true;
        }

        $sInput['id'] = $sId;
        $sInput['slug'] = $slug ?: ($seriesId . '-session-' . $sNo);
        $sInput['series'] = $seriesId;
        $sInput['session_no'] = $sNo;
        $sInput['category'] = $category;
        $sInput['subcategory'] = $subcategory;
        $sInput['language_code'] = $primaryLang;
        $sInput['utm_campaign'] = $seriesId;
        $sInput['locales'] = $localeBlocks;
        if (!isset($sInput['registration_open']) && !isset($sInput['reg_status'])) {
            $sInput['registration_open'] = ($sNo === 1);
            $sInput['reg_status'] = ($sNo === 1) ? 'open' : 'soon';
        }
        $sessionRecord = sgWebNormalizeSession($sInput, (int)$idx);
    } else {
        // Legacy flat payload mode
        $titlePrimary = trim((string)($sInput['title'] ?? ($sInput['title_fa'] ?? '')));
        $titleEn = trim((string)($sInput['title_en'] ?? '')) ?: ($titlePrimary ?: "Session {$sNo}: {$seriesName}");
        $titlePrimary = $titlePrimary ?: "Session {$sNo}: {$seriesName}";

        $slug = sgWebSlugify((string)($sInput['slug'] ?? ''), sgWebSlugify($titleEn, $seriesId . '-session-' . $sNo));
        if (isset($seenSlugs[$slug])) {
            $slug = strtolower($seriesId . '-session-' . $sNo);
        }
        $seenSlugs[$slug] = true;

        $startUtc = trim((string)($sInput['start_utc'] ?? ''));
        if ($startUtc === '' || ($parsedTs = strtotime($startUtc)) === false) {
            $parsedTs = strtotime("+{$sNo} week 15:30:00 UTC");
        }
        $startUtc = gmdate('Y-m-d\TH:i:s\Z', $parsedTs);

        $excerptEn = trim((string)($sInput['excerpt_en'] ?? ($primaryLang === 'en' ? ($sInput['excerpt'] ?? '') : '')));
        $excerptFa = trim((string)($sInput['excerpt_fa'] ?? ($primaryLang === 'fa' ? ($sInput['excerpt'] ?? '') : '')));
        if ($excerptEn === '') $excerptEn = $excerptFa ?: "Free online session on {$seriesName}.";
        $excerptPrimary = $excerptFa ?: ($primaryLang !== 'fa' && !empty($sInput['excerpt']) ? trim((string)$sInput['excerpt']) : "جلسه آنلاین و رایگان درباره {$seriesName}.");

        $bodyFallbackRaw = sgWebSanitizeStringList($sInput['body'] ?? []);
        $bodyEnParas = sgWebSanitizeStringList($sInput['body_en'] ?? ($primaryLang === 'en' ? $bodyFallbackRaw : []));
        $bodyFaParas = sgWebSanitizeStringList($sInput['body_fa'] ?? ($primaryLang === 'fa' ? $bodyFallbackRaw : []));
        if (empty($bodyEnParas) && !empty($bodyFaParas)) $bodyEnParas = $bodyFaParas;
        if (empty($bodyEnParas)) {
            $bodyEnParas = [
                "The {$seriesName} offers an established legal pathway for international investors and families.",
                "In this session, Sharif Group specialists provide full details on requirements, timelines, and costs."
            ];
        }
        $bodyParas = !empty($bodyFaParas) ? $bodyFaParas : (($primaryLang !== 'fa' && !empty($bodyFallbackRaw)) ? $bodyFallbackRaw : [
            "برنامه سرمایه‌گذاری {$seriesName} یکی از گزینه‌های برجسته برای متقاضیان بین‌المللی است.",
            "در این وبینار جامع، کارشناسان ارشد شریف گروپ کلیه جزئیات، مراحل و هزینه‌ها را تشریح خواهند کرد."
        ]);

        $outcomesFallback = sgWebSanitizeStringList($sInput['outcomes'] ?? []);
        $outcomesEn = sgWebSanitizeStringList($sInput['outcomes_en'] ?? ($primaryLang === 'en' ? $outcomesFallback : []));
        $outcomesFa = sgWebSanitizeStringList($sInput['outcomes_fa'] ?? ($primaryLang === 'fa' ? $outcomesFallback : []));
        if (empty($outcomesEn) && !empty($outcomesFa)) $outcomesEn = $outcomesFa;
        if (empty($outcomesEn)) {
            $outcomesEn = [
                "Program overview and eligibility criteria",
                "Investment options and complete cost breakdown",
                "Including dependent family members in the application",
                "Step-by-step roadmap from filing to completion",
                "Live interactive Q&A with Senior Consultants"
            ];
        }
        $outcomesFa = !empty($outcomesFa) ? $outcomesFa : (($primaryLang !== 'fa' && !empty($outcomesFallback)) ? $outcomesFallback : [
            "آشنایی با قوانین و شرایط برنامه",
            "بررسی گزینه‌های سرمایه‌گذاری و جدول هزینه‌ها",
            "شرایط افزودن افراد وابسته و اعضای خانواده",
            "مراحل گام‌به‌گام از ثبت پرونده تا دریافت نتیجه",
            "پرسش و پاسخ زنده با مشاوران ارشد"
        ]);

        $customSpeakers = sgWebSanitizeSpeakers($sInput['speakers'] ?? []);
        $speakers = !empty($customSpeakers) ? $customSpeakers : sgWebDefaultSpeakers('en');
        $speakersFa = !empty($customSpeakers) ? $customSpeakers : sgWebDefaultSpeakers('fa');
        $agendaEn = sgWebSanitizeAgenda($sInput['agenda'] ?? []) ?: [
            ['time' => '0–5',   'topic' => 'Welcome and introductory poll'],
            ['time' => '5–10',  'topic' => 'About Sharif Group & speakers'],
            ['time' => '10–40', 'topic' => 'Main program & presentation'],
            ['time' => '40–45', 'topic' => 'Next steps: private consultation'],
            ['time' => '45–60', 'topic' => 'Live Q&A session'],
            ['time' => '60–65', 'topic' => 'Summary & next session'],
        ];
        $agendaFa = sgWebSanitizeAgenda($sInput['agenda'] ?? []) ?: [
            ['time' => '۰–۵',   'topic' => 'خوشامدگویی و نظرسنجی آغازین'],
            ['time' => '۵–۱۰',  'topic' => 'معرفی شریف گروپ و سخنرانان'],
            ['time' => '۱۰–۴۰', 'topic' => 'محتوای اصلی و تحلیل برنامه'],
            ['time' => '۴۰–۴۵', 'topic' => 'قدم بعدی: مشاوره خصوصی و چک‌لیست'],
            ['time' => '۴۵–۶۰', 'topic' => 'پرسش و پاسخ زنده'],
            ['time' => '۶۰–۶۵', 'topic' => 'جمع‌بندی و معرفی جلسه بعد'],
        ];
        $tagDefault = trim((string)($seriesInput['series_tag'] ?? ('Series ' . str_pad((string)$sNo, 2, '0', STR_PAD_LEFT) . ' · ' . ucfirst($subcategory))));

        $sessionRecord = sgWebNormalizeSession([
            'id'                => $sId,
            'slug'              => $slug,
            'series'            => $seriesId,
            'session_no'        => $sNo,
            'category'          => $category,
            'subcategory'       => $subcategory,
            'start_utc'         => $startUtc,
            'duration_min'      => max(15, (int)($sInput['duration_min'] ?? 65)),
            'capacity'          => max(10, (int)($sInput['capacity'] ?? 100)),
            'join_visibility'   => $sInput['join_visibility'] ?? 'public',
            'join_url'          => $sInput['join_url'] ?? '',
            'registration_open' => isset($sInput['registration_open']) ? (bool)$sInput['registration_open'] : ($sNo === 1),
            'reg_status'        => isset($sInput['registration_open']) ? ($sInput['registration_open'] ? 'open' : 'closed') : ($sNo === 1 ? 'open' : 'soon'),
            'language_code'     => $primaryLang,
            'series_tag'        => $tagDefault,
            'speakers'          => $speakers,
            'locales'           => [
                'fa' => ['title' => $primaryLang === 'fa' ? $titlePrimary : $titleEn, 'excerpt' => $primaryLang === 'fa' ? $excerptPrimary : $excerptEn, 'body' => $bodyParas, 'outcomes' => $outcomesFa, 'speakers' => $speakersFa, 'agenda' => $agendaFa, 'series_tag' => $tagDefault],
                'en' => ['title' => $titleEn, 'excerpt' => $excerptEn, 'body' => $bodyEnParas, 'outcomes' => $outcomesEn, 'speakers' => $speakers, 'agenda' => $agendaEn, 'series_tag' => $tagDefault],
                'ar' => ['title' => $titleEn, 'excerpt' => $excerptEn, 'body' => $bodyEnParas, 'outcomes' => $outcomesEn, 'speakers' => $speakers, 'agenda' => $agendaEn, 'series_tag' => $tagDefault],
                'zh' => ['title' => $titleEn, 'excerpt' => $excerptEn, 'body' => $bodyEnParas, 'outcomes' => $outcomesEn, 'speakers' => $speakers, 'agenda' => $agendaEn, 'series_tag' => $tagDefault],
            ],
        ], (int)$idx);
    }

    $processedSessions[] = $sessionRecord;
}

if ($action === 'activate' && !empty($validationErrors)) {
    jsonResponse([
        'success' => false,
        'error'   => 'Series validation failed before launching live.',
        'details' => $validationErrors
    ], 422);
}

$rootDir = sgWebRootDir();
$nowIso = gmdate('Y-m-d\TH:i:s\Z');

// ── 3. UPDATE CATALOG STORAGE (data/sgcms_series_catalog.json) ───────────
$catalogFile = $rootDir . '/data/sgcms_series_catalog.json';
$catalog = sgWebReadJsonFile($catalogFile, ['catalog' => []]);
if (!isset($catalog['catalog']) || !is_array($catalog['catalog'])) {
    $catalog = ['catalog' => []];
}

$seriesMetaEntry = [
    'series_id'        => $seriesId,
    'series_name'      => $seriesName,
    'series_tag'       => $seriesMeta['locales']['en']['series_tag'] ?? trim((string)($seriesInput['series_tag'] ?? '')),
    'category'         => $category,
    'subcategory'      => $subcategory,
    'primary_language' => $primaryLang,
    'session_count'    => count($processedSessions),
    'status'           => ($action === 'activate') ? 'active' : 'staged',
    'created_at'       => $nowIso,
    'updated_at'       => $nowIso,
    'series_meta'      => $seriesMeta,
    'sessions'         => array_map(static function ($s) {
        return [
            'session_no'   => $s['session_no'],
            'id'           => $s['id'],
            'slug'         => $s['slug'],
            'title'        => $s['en']['title'] ?? ($s['fa']['title'] ?? ''),
            'start_utc'    => $s['start_utc'],
            'event_status' => $s['event_status']
        ];
    }, $processedSessions),
    'full_sessions'    => $processedSessions
];

if ($action === 'activate') {
    foreach ($catalog['catalog'] as &$catItem) {
        if (($catItem['status'] ?? '') === 'active') {
            $catItem['status'] = 'completed';
            $catItem['updated_at'] = $nowIso;
        }
    }
    unset($catItem);
}

$foundCatIdx = -1;
foreach ($catalog['catalog'] as $cIdx => $cItem) {
    if (($cItem['series_id'] ?? '') === $seriesId) {
        $foundCatIdx = $cIdx;
        if (!empty($cItem['created_at'])) {
            $seriesMetaEntry['created_at'] = $cItem['created_at'];
        }
        break;
    }
}
if ($foundCatIdx >= 0) {
    $catalog['catalog'][$foundCatIdx] = $seriesMetaEntry;
} else {
    array_unshift($catalog['catalog'], $seriesMetaEntry);
}

sgWebWriteJsonFile($catalogFile, $catalog);

// ── 4. IF ACTION IS ACTIVATE: ARCHIVE OUTGOING SERIES & LAUNCH LIVE ──────
$historyList = sgWebListHistory($rootDir);
if ($action === 'activate') {
    $liveBefore = sgWebLoadLiveSessions($rootDir);
    $oldSessions = $liveBefore['sessions'] ?? [];

    // Backup outgoing series to data/sgcms_series_archive/ cleanly (array or object format)
    if (!empty($oldSessions)) {
        $archiveDir = $rootDir . '/data/sgcms_series_archive';
        if (!is_dir($archiveDir)) {
            @mkdir($archiveDir, 0755, true);
        }
        $oldSeriesSlug = preg_replace('/[^a-z0-9_-]/i', '', (string)($oldSessions[0]['series'] ?? 'previous')) ?: 'previous';
        $archivePath = $archiveDir . '/series_' . $oldSeriesSlug . '_' . date('Ymd_His') . '.json';
        sgWebWriteJsonFile($archivePath, [
            'sgcms_webinars' => $oldSessions,
            'series_meta'    => $liveBefore['series_meta'] ?? null
        ]);
    }

    $pubRes = sgWebPublishLive(
        $rootDir,
        $processedSessions,
        $seriesMeta,
        1,
        [],
        $publisher,
        "Launched new series '{$seriesName}' ({$seriesId})",
        true,
        $oldSessions,
        true,
        true
    );
    $historyList = $pubRes['history'];
}

// ── 5. RETURN SUCCESS RESPONSE ──────────────────────────────────────────
$urls = array_map(static function ($s) {
    return [
        'session_no' => $s['session_no'],
        'slug'       => $s['slug'],
        'url_en'     => '/events/' . $s['slug'] . '/',
        'url_ar'     => '/ar/events/' . $s['slug'] . '/',
        'url_fa'     => '/fa/events/' . $s['slug'] . '/',
        'url_zh'     => '/zh/events/' . $s['slug'] . '/'
    ];
}, $processedSessions);

jsonResponse([
    'success'       => true,
    'action'        => $action,
    'series_id'     => $seriesId,
    'series_name'   => $seriesName,
    'series_meta'   => $seriesMeta,
    'status'        => ($action === 'activate') ? 'active' : 'staged',
    'session_count' => count($processedSessions),
    'sessions'      => $processedSessions,
    'urls'          => $urls,
    'history'       => $historyList,
    'message'       => ($action === 'activate')
        ? "Series '{$seriesName}' has been activated and published to the live website!"
        : "Series '{$seriesName}' has been saved as a staged draft."
]);
