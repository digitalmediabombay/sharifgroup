<?php
/**
 * Sharif Group CMS - Update Webinar Session Controls API
 * 
 * Safely updates an individual webinar session's live meeting URL,
 * visibility, registration status, event status, and hero promotion.
 * Synchronizes data atomically to data/sgcms_webinars.json and assets/js/webinars-data.js.
 * ZERO static HTML files are modified, preventing any regression or file corruption.
 */

require_once __DIR__ . '/webinar-lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['error' => 'Method not allowed. Only POST is accepted.'], 405);
}

startSecureSession();
$adminUser = requireAdminAuth();
$body = getJsonBody();

if (empty($body) || !is_array($body)) {
    jsonResponse(['success' => false, 'error' => 'Invalid request payload.'], 400);
}

$sessionNo = isset($body['session_no']) ? (int)$body['session_no'] : null;
$sessionId = isset($body['id']) ? trim($body['id']) : '';

if (!$sessionNo && !$sessionId) {
    jsonResponse(['success' => false, 'error' => 'Session number or ID is required.'], 400);
}

// ── 1. VALIDATE ATTRIBUTES ──────────────────────────────────────────────
$validStatuses = ['upcoming', 'live', 'ended', 'postponed', 'cancelled'];
$eventStatus = isset($body['event_status']) ? strtolower(trim($body['event_status'])) : null;
if ($eventStatus !== null && !in_array($eventStatus, $validStatuses, true)) {
    jsonResponse(['success' => false, 'error' => 'Invalid event status. Allowed: upcoming, live, ended, postponed, cancelled.'], 400);
}

$joinVisibility = isset($body['join_visibility']) ? strtolower(trim($body['join_visibility'])) : null;
if ($joinVisibility !== null && !in_array($joinVisibility, ['public', 'registrants'], true)) {
    jsonResponse(['success' => false, 'error' => 'Invalid join visibility. Allowed: public, registrants.'], 400);
}

$joinUrl = isset($body['join_url']) ? trim($body['join_url']) : null;
if ($joinUrl !== null && $joinUrl !== '') {
    if (!preg_match('#^https?://#i', $joinUrl)) {
        jsonResponse(['success' => false, 'error' => 'Join URL must begin with https:// or http://'], 400);
    }
}

$registrationOpen = isset($body['registration_open']) ? (bool)$body['registration_open'] : null;
$setAsHero = isset($body['set_as_hero']) ? (bool)$body['set_as_hero'] : null;
$startUtc = isset($body['start_utc']) ? trim($body['start_utc']) : null;
$durationMin = isset($body['duration_min']) ? max(10, (int)$body['duration_min']) : null;
$speakers = isset($body['speakers']) && is_array($body['speakers']) ? sgWebSanitizeSpeakers($body['speakers']) : null;
$speakersByLang = isset($body['speakers_by_lang']) && is_array($body['speakers_by_lang']) ? $body['speakers_by_lang'] : null;
$speakerLocale = isset($body['locale']) ? strtolower(trim((string)$body['locale'])) : null;
if ($speakerLocale !== null && !in_array($speakerLocale, SG_WEB_LANGS, true)) {
    $speakerLocale = null;
}
$applySpeakersAll = !empty($body['apply_speakers_all_langs']);

// ── 2. READ WEBINARS (Single Source of Truth) ───────────────────────────
$rootDir = sgWebRootDir();
$loaded = sgWebLoadLiveSessions($rootDir);
$webinars = $loaded['sessions'] ?? [];
$seriesMeta = $loaded['series_meta'] ?? [];

if (empty($webinars)) {
    jsonResponse(['success' => false, 'error' => 'No webinar sessions found to update.'], 404);
}

// ── 3. LOCATE AND UPDATE TARGET SESSION ──────────────────────────────────
$targetIndex = -1;
foreach ($webinars as $idx => $w) {
    if ($sessionNo && (int)($w['session_no'] ?? 0) === $sessionNo) {
        $targetIndex = $idx;
        break;
    }
    if ($sessionId && strcasecmp(trim($w['id'] ?? ''), $sessionId) === 0) {
        $targetIndex = $idx;
        break;
    }
}

if ($targetIndex < 0) {
    jsonResponse(['success' => false, 'error' => 'Target webinar session not found.'], 404);
}

$targetSession = &$webinars[$targetIndex];
$actualSessionNo = (int)($targetSession['session_no'] ?? ($sessionNo ?: 1));

// Apply changes
if ($eventStatus !== null) {
    $targetSession['event_status'] = $eventStatus;
}

if ($joinVisibility !== null) {
    $targetSession['join_visibility'] = $joinVisibility;
}

if ($joinUrl !== null) {
    $targetSession['join_url'] = $joinUrl;
}

if ($registrationOpen !== null) {
    $targetSession['registration_open'] = $registrationOpen;
    $targetSession['reg_status'] = $registrationOpen ? 'open' : 'closed';
}

if (!empty($startUtc)) {
    $ts = strtotime($startUtc);
    if ($ts !== false) {
        $cleanUtc = gmdate('Y-m-d\TH:i:s\Z', $ts);
        $targetSession['start_utc'] = $cleanUtc;
        $targetSession['date_confirmed'] = true;
        $startUtc = $cleanUtc;
    }
}

if ($durationMin !== null) {
    $targetSession['duration_min'] = $durationMin;
}

if ($speakersByLang !== null) {
    foreach (SG_WEB_LANGS as $lgCode) {
        if (isset($speakersByLang[$lgCode]) && is_array($speakersByLang[$lgCode])) {
            if (!isset($targetSession[$lgCode]) || !is_array($targetSession[$lgCode])) {
                $targetSession[$lgCode] = [];
            }
            $targetSession[$lgCode]['speakers'] = sgWebSanitizeSpeakers($speakersByLang[$lgCode]);
        }
    }
    if (!empty($targetSession['en']['speakers'])) {
        $targetSession['speakers'] = $targetSession['en']['speakers'];
    }
} elseif ($speakers !== null) {
    if ($speakerLocale !== null) {
        if (!isset($targetSession[$speakerLocale]) || !is_array($targetSession[$speakerLocale])) {
            $targetSession[$speakerLocale] = [];
        }
        $targetSession[$speakerLocale]['speakers'] = $speakers;
        if ($speakerLocale === 'en') {
            $targetSession['speakers'] = $speakers;
        }
    } else {
        $targetSession['speakers'] = $speakers;
        foreach (SG_WEB_LANGS as $lgCode) {
            if (!isset($targetSession[$lgCode]) || !is_array($targetSession[$lgCode])) {
                $targetSession[$lgCode] = [];
            }
            if ($lgCode === 'en' || $applySpeakersAll || empty($targetSession[$lgCode]['speakers'])) {
                $targetSession[$lgCode]['speakers'] = $speakers;
            }
        }
    }
}

$targetSession['updated_at'] = date('Y-m-d H:i:s');

// ── 4. HANDLE HERO OVERRIDE & SCHEDULE STATE ────────────────────────────
$draftSnapshot = readDraftSnapshot();
$schedule = $draftSnapshot['sgcms_webinar_schedule'] ?? [];
if (!is_array($schedule)) $schedule = [];
if (!isset($schedule['sessions']) || !is_array($schedule['sessions'])) {
    $schedule['sessions'] = [];
}
if (!isset($schedule['sessions'][$actualSessionNo])) {
    $schedule['sessions'][$actualSessionNo] = [];
}

if ($joinUrl !== null) $schedule['sessions'][$actualSessionNo]['join_url'] = $joinUrl;
if ($eventStatus !== null) $schedule['sessions'][$actualSessionNo]['event_status'] = $eventStatus;
if ($registrationOpen !== null) $schedule['sessions'][$actualSessionNo]['reg_status'] = $registrationOpen ? 'open' : 'closed';
if (!empty($startUtc)) $schedule['sessions'][$actualSessionNo]['start_utc'] = $startUtc;
if ($durationMin !== null) $schedule['sessions'][$actualSessionNo]['duration_min'] = $durationMin;
if ($speakersByLang !== null) {
    $cleanByLang = [];
    foreach (SG_WEB_LANGS as $lgCode) {
        if (isset($targetSession[$lgCode]['speakers'])) {
            $cleanByLang[$lgCode] = $targetSession[$lgCode]['speakers'];
        }
    }
    $schedule['sessions'][$actualSessionNo]['speakers_by_lang'] = $cleanByLang;
} elseif ($speakers !== null && ($speakerLocale === null || $speakerLocale === 'en')) {
    $schedule['sessions'][$actualSessionNo]['speakers'] = $speakers;
    if ($applySpeakersAll) {
        $schedule['sessions'][$actualSessionNo]['apply_speakers_all_langs'] = true;
    }
}

if ($setAsHero === true) {
    $schedule['active_session_no'] = $actualSessionNo;
} elseif ($setAsHero === false) {
    if (!empty($schedule['active_session_no']) && (int)$schedule['active_session_no'] === $actualSessionNo) {
        unset($schedule['active_session_no']);
    }
}

$heroSessionNo = !empty($schedule['active_session_no']) ? (int)$schedule['active_session_no'] : null;
$publisher = !empty($adminUser['name']) ? (string)$adminUser['name'] : (!empty($adminUser['email']) ? (string)$adminUser['email'] : 'Admin');

// ── 5. ATOMIC PERSISTENCE VIA SHARED PUBLISHER (Zero HTML touched) ──────
sgWebPublishLive(
    $rootDir,
    $webinars,
    $seriesMeta,
    $heroSessionNo,
    $schedule,
    $publisher,
    "Quick update Session {$actualSessionNo}",
    false,
    [],
    false,
    false
);

// ── 6. RETURN SUCCESS ───────────────────────────────────────────────────
jsonResponse([
    'success'         => true,
    'message'         => "Session {$actualSessionNo} updated successfully.",
    'session'         => $targetSession,
    'hero_session_no' => $heroSessionNo
]);
