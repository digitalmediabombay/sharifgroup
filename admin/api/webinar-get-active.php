<?php
/**
 * Sharif Group CMS - Get Active Live Webinar Series API
 * 
 * Returns the currently active webinar series, its sessions pipeline,
 * and the auto-derived hero session currently promoted on the live website.
 */

require_once __DIR__ . '/webinar-lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(['error' => 'Method not allowed. Only GET is accepted.'], 405);
}

startSecureSession();
$adminUser = requireAdminAuth();

$rootDir = sgWebRootDir();
$requestedSeriesId = isset($_GET['series_id']) ? trim((string)$_GET['series_id']) : '';

// ── 1. READ WEBINARS DATA (Active Live or Requested Staged Series) ────────
$loaded = sgWebLoadLiveSessions($rootDir);
$webinars = $loaded['sessions'] ?? [];
$seriesMeta = $loaded['series_meta'] ?? [];
$isStagedPreview = false;

if ($requestedSeriesId !== '') {
    $catData = sgWebReadJsonFile($rootDir . '/data/sgcms_series_catalog.json', ['catalog' => []]);
    foreach (($catData['catalog'] ?? []) as $catItem) {
        if (($catItem['series_id'] ?? '') === $requestedSeriesId && in_array(strtolower((string)($catItem['status'] ?? '')), ['staged', 'draft'], true)) {
            if (!empty($catItem['full_sessions']) && is_array($catItem['full_sessions'])) {
                $webinars = $catItem['full_sessions'];
                $seriesMeta = sgWebSanitizeSeriesMeta($catItem['series_meta'] ?? ['series_name' => $catItem['series_name'] ?? ''], $requestedSeriesId);
                $isStagedPreview = true;
            }
            break;
        }
    }
}

if (empty($webinars) || !is_array($webinars)) {
    jsonResponse([
        'success'  => false,
        'error'    => 'No webinar data found.',
        'series'   => null,
        'sessions' => []
    ], 404);
}

// ── 2. READ REALTIME SCHEDULE OVERRIDES (For Live Series) ───────────────
$schedule = null;
$activeSessionNoOverride = null;
if (!$isStagedPreview) {
    $draftSnapshot = readDraftSnapshot();
    if (!empty($draftSnapshot['sgcms_webinar_schedule'])) {
        $schedule = $draftSnapshot['sgcms_webinar_schedule'];
    } else {
        $pubSnapshot = readPublishedSnapshot();
        if (!empty($pubSnapshot['sgcms_webinar_schedule'])) {
            $schedule = $pubSnapshot['sgcms_webinar_schedule'];
        }
    }

    $activeSessionNoOverride = !empty($schedule['active_session_no']) ? (int)$schedule['active_session_no'] : null;

    if (!empty($schedule['sessions']) && is_array($schedule['sessions'])) {
        foreach ($webinars as &$wItem) {
            $sNum = (int)($wItem['session_no'] ?? 0);
            if (!empty($schedule['sessions'][$sNum])) {
                $ovr = $schedule['sessions'][$sNum];
                if (!empty($ovr['start_utc'])) $wItem['start_utc'] = $ovr['start_utc'];
                if (isset($ovr['join_url'])) $wItem['join_url'] = trim($ovr['join_url']);
                if (isset($ovr['join_visibility'])) $wItem['join_visibility'] = $ovr['join_visibility'];
                if (isset($ovr['duration_min'])) $wItem['duration_min'] = (int)$ovr['duration_min'];
                if (isset($ovr['reg_status'])) {
                    $wItem['reg_status'] = $ovr['reg_status'];
                    $wItem['registration_open'] = ($ovr['reg_status'] === 'open');
                }
                if (!empty($ovr['event_status'])) {
                    $wItem['event_status'] = $ovr['event_status'];
                }
                if (!empty($ovr['speakers_by_lang']) && is_array($ovr['speakers_by_lang'])) {
                    foreach (SG_WEB_LANGS as $lg) {
                        if (isset($ovr['speakers_by_lang'][$lg]) && is_array($ovr['speakers_by_lang'][$lg])) {
                            if (!isset($wItem[$lg]) || !is_array($wItem[$lg])) $wItem[$lg] = [];
                            $wItem[$lg]['speakers'] = $ovr['speakers_by_lang'][$lg];
                        }
                    }
                    if (!empty($ovr['speakers_by_lang']['en'])) {
                        $wItem['speakers'] = $ovr['speakers_by_lang']['en'];
                    }
                }
            }
        }
        unset($wItem);
    }
}

// ── 3. PROCESS SESSIONS & MULTI-TIMEZONE CONVERSIONS ─────────────────────
$nowTimestamp = time();
$processedSessions = [];
$completedCount = 0;
$upcomingCount = 0;

$firstItem = $webinars[0];
$seriesSlug = $firstItem['series'] ?? 'dominica-pilot';
$seriesCategory = $firstItem['category'] ?? 'Citizenship';
$seriesSubcat = $firstItem['subcategory'] ?? 'dominica';

foreach ($webinars as $w) {
    $sNo = (int)($w['session_no'] ?? 1);
    $startUtc = $w['start_utc'] ?? '2026-11-19T15:30:00Z';
    $durationMin = (int)($w['duration_min'] ?? 60);

    // Calculate start & end unix timestamps (minimum 2-hour window, matching live website lifecycle)
    $startTs = strtotime($startUtc);
    if ($startTs === false) $startTs = $nowTimestamp;
    $endTs = $startTs + max($durationMin * 60, 7200);

    // Determine derived real-time event status (preserve manual cancelled/postponed/ended)
    $rawStatus = strtolower(trim($w['event_status'] ?? 'upcoming'));
    $derivedStatus = $rawStatus;

    if ($rawStatus === 'cancelled' || $rawStatus === 'postponed') {
        $derivedStatus = $rawStatus;
    } elseif ($rawStatus === 'ended') {
        $derivedStatus = 'ended';
        $completedCount++;
    } elseif ($nowTimestamp > $endTs) {
        $derivedStatus = 'ended';
        $completedCount++;
    } elseif ($nowTimestamp >= $startTs || $rawStatus === 'live') {
        $derivedStatus = 'live';
        $upcomingCount++;
    } else {
        $derivedStatus = 'upcoming';
        $upcomingCount++;
    }

    // Timezone conversions
    $dtUtc = new DateTime("@$startTs");
    $dtUtc->setTimezone(new DateTimeZone('UTC'));

    $dtDubai = clone $dtUtc;
    $dtDubai->setTimezone(new DateTimeZone('Asia/Dubai'));

    $dtKabul = clone $dtUtc;
    $dtKabul->setTimezone(new DateTimeZone('Asia/Kabul'));

    $dtIstanbul = clone $dtUtc;
    $dtIstanbul->setTimezone(new DateTimeZone('Europe/Istanbul'));

    $titleEn = $w['en']['title'] ?? ($w['title'] ?? ('Session ' . $sNo));
    $titleFa = $w['fa']['title'] ?? '';
    $titleAr = $w['ar']['title'] ?? '';
    $titleZh = $w['zh']['title'] ?? '';

    $excerptEn = $w['en']['excerpt'] ?? ($w['excerpt'] ?? '');
    $excerptFa = $w['fa']['excerpt'] ?? '';

    $joinUrl = ($derivedStatus === 'ended' || $derivedStatus === 'cancelled') ? '' : trim($w['join_url'] ?? '');
    $regOpen = !empty($w['registration_open']) && !in_array($derivedStatus, ['ended', 'cancelled', 'postponed'], true);
    $regStatusVal = strtolower(trim((string)($w['reg_status'] ?? '')));

    $locBlocks = [];
    foreach (SG_WEB_LANGS as $lg) {
        $locBlocks[$lg] = sgWebSanitizeLocaleBlock($w[$lg] ?? []);
    }

    $processedSessions[] = [
        'session_no'        => $sNo,
        'id'                => $w['id'] ?? ('WEB0' . $sNo),
        'slug'              => $w['slug'] ?? '',
        'series'            => $w['series'] ?? $seriesSlug,
        'category'          => $w['category'] ?? $seriesCategory,
        'subcategory'       => $w['subcategory'] ?? $seriesSubcat,
        'title'             => $titleEn,
        'title_en'          => $titleEn,
        'title_fa'          => $titleFa,
        'title_ar'          => $titleAr,
        'title_zh'          => $titleZh,
        'excerpt'           => $excerptEn,
        'excerpt_fa'        => $excerptFa,
        'start_utc'         => $dtUtc->format('Y-m-d\TH:i:s\Z'),
        'date_confirmed'    => isset($w['date_confirmed']) ? (bool)$w['date_confirmed'] : true,
        'date_formatted'    => $dtUtc->format('l, j M Y'),
        'date_day_num'      => $dtUtc->format('j'),
        'date_month'        => $dtUtc->format('M'),
        'date_year'         => $dtUtc->format('Y'),
        'time_utc'          => $dtUtc->format('H:i') . ' UTC',
        'time_dubai'        => $dtDubai->format('H:i') . ' GST',
        'time_kabul'        => $dtKabul->format('H:i') . ' AFT',
        'time_istanbul'     => $dtIstanbul->format('H:i') . ' TRT',
        'duration_min'      => $durationMin,
        'capacity'          => (int)($w['capacity'] ?? 100),
        'event_status'      => $derivedStatus,
        'registration_open' => $regOpen,
        'reg_status'        => $regStatusVal,
        'join_visibility'   => $w['join_visibility'] ?? 'public',
        'join_url'          => $joinUrl,
        'has_join_url'      => !empty($joinUrl),
        'image'             => $w['image'] ?? '',
        'is_hero'           => false, // will be marked below
        'speakers'          => $w['speakers'] ?? [],
        'locales'           => $locBlocks
    ];
}

// Sort sessions chronologically by session_no
usort($processedSessions, function($a, $b) {
    return ($a['session_no'] <=> $b['session_no']);
});

// Automatic Cascade: When previous session ends, next upcoming session opens registration
$totalProcessed = count($processedSessions);
for ($i = 0; $i < $totalProcessed; $i++) {
    $curr = &$processedSessions[$i];
    $prev = ($i > 0) ? $processedSessions[$i - 1] : null;

    if ($curr['event_status'] === 'upcoming') {
        $hasPriorActive = false;
        for ($j = 0; $j < $i; $j++) {
            $stJ = $processedSessions[$j]['event_status'];
            if ($stJ === 'upcoming' || $stJ === 'live') {
                $hasPriorActive = true;
                break;
            }
        }
        if (!$hasPriorActive || ($prev && $prev['event_status'] === 'ended')) {
            if (($curr['reg_status'] ?? '') !== 'closed') {
                $curr['registration_open'] = true;
                $curr['reg_status'] = 'open';
            }
        }
    } elseif (in_array($curr['event_status'], ['ended', 'cancelled', 'postponed'], true)) {
        $curr['registration_open'] = false;
        $curr['reg_status'] = 'closed';
    }
    unset($curr);
}

// ── 4. DERIVE THE ACTIVE FEATURED HERO SESSION ──────────────────────────
$heroSession = null;
$heroSource = 'auto_upcoming';

// Case A: Explicit admin override (ignore if that session has already ended)
if ($activeSessionNoOverride) {
    foreach ($processedSessions as &$s) {
        if ($s['session_no'] === $activeSessionNoOverride && $s['event_status'] !== 'ended') {
            $heroSession = &$s;
            $heroSource = 'manual_pin';
            break;
        }
    }
    unset($s);
}

// Case B: First currently LIVE session
if (!$heroSession) {
    foreach ($processedSessions as &$s) {
        if ($s['event_status'] === 'live') {
            $heroSession = &$s;
            $heroSource = 'auto_live';
            break;
        }
    }
    unset($s);
}

// Case C: First UPCOMING session
if (!$heroSession) {
    foreach ($processedSessions as &$s) {
        if ($s['event_status'] === 'upcoming') {
            $heroSession = &$s;
            $heroSource = 'auto_upcoming';
            break;
        }
    }
    unset($s);
}

// Case D: If all sessions have ended, select the final session
if (!$heroSession && !empty($processedSessions)) {
    $heroSession = &$processedSessions[count($processedSessions) - 1];
    $heroSource = 'series_concluded';
}

if ($heroSession) {
    $heroSession['is_hero'] = true;
    $heroSession['hero_source'] = $heroSource;
    $heroSession['is_manual_pin'] = ($heroSource === 'manual_pin');
}

// ── 5. ASSEMBLE SERIES METADATA ─────────────────────────────────────────
$totalSessions = count($processedSessions);
$progressPercent = $totalSessions > 0 ? (int)round(($completedCount / $totalSessions) * 100) : 0;
$isSeriesComplete = ($completedCount >= $totalSessions && $totalSessions > 0);

$seriesDisplayTitle = 'Dominica Pilot Series — Second Passport for Afghans';
if ($seriesSubcat) {
    $countryName = ucwords(str_replace('-', ' ', $seriesSubcat));
    if ($seriesSlug !== 'dominica-pilot') {
        $seriesDisplayTitle = $countryName . ' Citizenship & Residency Series';
    }
}

$seriesData = [
    'id'                 => $seriesSlug,
    'slug'               => $seriesSlug,
    'title'              => $seriesDisplayTitle,
    'category'           => $seriesCategory,
    'country'            => ucwords(str_replace('-', ' ', $seriesSubcat)),
    'total_sessions'     => $totalSessions,
    'completed_sessions' => $completedCount,
    'upcoming_sessions'  => $upcomingCount,
    'progress_percent'   => $progressPercent,
    'is_active'          => true,
    'is_complete'        => $isSeriesComplete,
    'public_events_url'  => '/events/',
    'public_webinar_url' => '/webinars/'
];

$activeDraft = !$isStagedPreview ? sgWebReadDraft($rootDir) : null;
$historyList = sgWebListHistory($rootDir);

// ── 6. RESPONSE ─────────────────────────────────────────────────────────
jsonResponse([
    'success'               => true,
    'langs'                 => SG_WEB_LANGS,
    'is_staged'             => $isStagedPreview,
    'series'                => $seriesData,
    'series_meta'           => $seriesMeta,
    'featured_hero_session' => $heroSession,
    'sessions'              => $processedSessions,
    'draft'                 => $activeDraft,
    'history'               => $historyList,
    'transition'            => [
        'is_series_complete'    => $isSeriesComplete,
        'can_create_new_series' => $isSeriesComplete,
        'notice'                => $isSeriesComplete
            ? 'All sessions in this series have concluded. You can now launch a new series for the website.'
            : "Current active series has {$upcomingCount} upcoming session(s). It remains live on the website until all sessions conclude."
    ]
]);
