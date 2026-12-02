<?php
/**
 * Sharif Group CMS - Multilingual Webinar Series Draft, Publish & Rollback API
 *
 * Mirrors the admin/site-content workflow for Webinars:
 * - action=save_draft   : Saves active series / staged edits without publishing live
 * - action=discard_draft: Clears active series unpublished draft
 * - action=publish_live : Validates all N sessions, snapshots history, and publishes atomically
 * - action=rollback     : Restores a previous webinar snapshot cleanly
 */

require_once __DIR__ . '/webinar-lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'error' => 'Method not allowed. Only POST is accepted.'], 405);
}

startSecureSession();
$adminUser = requireAdminAuth();
$publisher = !empty($adminUser['name']) ? (string)$adminUser['name'] : (!empty($adminUser['email']) ? (string)$adminUser['email'] : 'Admin');

$body = getJsonBody();
if (empty($body) || !is_array($body)) {
    jsonResponse(['success' => false, 'error' => 'Invalid JSON request payload.'], 400);
}

$rootDir = sgWebRootDir();
$action = strtolower(trim((string)($body['action'] ?? 'publish_live')));
if (!in_array($action, ['save_draft', 'discard_draft', 'publish_live', 'rollback'], true)) {
    jsonResponse(['success' => false, 'error' => 'Invalid action. Allowed: save_draft, discard_draft, publish_live, rollback.'], 400);
}

if ($action === 'discard_draft') {
    sgWebClearDraft($rootDir);
    jsonResponse([
        'success' => true,
        'action'  => 'discard_draft',
        'message' => 'Unpublished draft discarded cleanly.'
    ]);
}

if ($action === 'rollback') {
    $snapId = trim((string)($body['snapshot_id'] ?? ''));
    $snap = sgWebReadHistorySnapshot($rootDir, $snapId);
    if (!$snap) {
        jsonResponse(['success' => false, 'error' => 'History snapshot not found or invalid snapshot ID.'], 404);
    }

    $liveBefore = sgWebLoadLiveSessions($rootDir);
    $oldSessions = $liveBefore['sessions'] ?? [];

    $restoredSessions = [];
    foreach ($snap['sessions'] as $idx => $rawS) {
        $restoredSessions[] = sgWebNormalizeSession($rawS, (int)$idx);
    }
    $restoredMeta = sgWebSanitizeSeriesMeta($snap['series_meta'] ?? [], !empty($restoredSessions[0]['series']) ? (string)$restoredSessions[0]['series'] : '');
    $restoredHero = !empty($snap['schedule']['active_session_no']) ? (int)$snap['schedule']['active_session_no'] : null;

    $result = sgWebPublishLive(
        $rootDir,
        $restoredSessions,
        $restoredMeta,
        $restoredHero,
        is_array($snap['schedule'] ?? null) ? $snap['schedule'] : [],
        $publisher,
        "Rolled back to {$snapId}",
        true,
        $oldSessions,
        true
    );

    jsonResponse([
        'success'         => true,
        'action'          => 'rollback',
        'restored_id'     => $snapId,
        'series_id'       => $result['series_id'],
        'series_meta'     => $result['series_meta'],
        'sessions'        => $result['sessions'],
        'hero_session_no' => $result['hero_session_no'],
        'history'         => $result['history'],
        'message'         => 'Rolled back to previous live snapshot cleanly.'
    ]);
}

// ── NORMALIZE INCOMING SESSIONS & SERIES META ────────────────────────────
$rawSessions = $body['sessions'] ?? null;
if (!is_array($rawSessions) || empty($rawSessions)) {
    jsonResponse(['success' => false, 'error' => 'A non-empty sessions array is required.'], 400);
}
if (count($rawSessions) > 20) {
    jsonResponse(['success' => false, 'error' => 'Maximum 20 sessions per series supported.'], 400);
}

$liveBefore = sgWebLoadLiveSessions($rootDir);
$liveSessions = $liveBefore['sessions'] ?? [];
$seriesId = trim((string)($body['series_id'] ?? ($liveSessions[0]['series'] ?? 'dominica-pilot'))) ?: 'dominica-pilot';
$seriesMeta = sgWebSanitizeSeriesMeta($body['series_meta'] ?? [], $seriesId);

$normalizedSessions = [];
$seenSlugs = [];
$errors = [];

foreach ($rawSessions as $idx => $rawS) {
    $norm = sgWebNormalizeSession($rawS, (int)$idx);
    if (empty($norm['series'])) {
        $norm['series'] = $seriesId;
    }

    if ($action === 'publish_live') {
        $sNo = $norm['session_no'];
        if (empty($norm['slug'])) {
            $errors[] = "Session {$sNo}: URL slug is required.";
        } elseif (!preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $norm['slug'])) {
            $errors[] = "Session {$sNo}: slug '{$norm['slug']}' may only contain lowercase letters, digits, and hyphens.";
        } elseif (isset($seenSlugs[$norm['slug']])) {
            $errors[] = "Duplicate slug detected: '{$norm['slug']}'. Every session must have a unique slug.";
        }
        $seenSlugs[$norm['slug']] = true;

        $hasAnyTitle = false;
        foreach (SG_WEB_LANGS as $lg) {
            if (!empty($norm[$lg]['title'])) {
                $hasAnyTitle = true;
                break;
            }
        }
        if (!$hasAnyTitle) {
            $errors[] = "Session {$sNo}: at least one language title (EN recommended) is required before publishing.";
        }
    }

    $normalizedSessions[] = $norm;
}

if (!empty($errors)) {
    jsonResponse([
        'success' => false,
        'error'   => 'Publish validation failed.',
        'details' => $errors
    ], 422);
}

usort($normalizedSessions, static function ($a, $b) {
    return ($a['session_no'] <=> $b['session_no']);
});

$heroSessionNo = null;
if (isset($body['hero_session_no']) && $body['hero_session_no'] !== '' && $body['hero_session_no'] !== null) {
    $heroSessionNo = (int)$body['hero_session_no'];
} else {
    foreach ($normalizedSessions as $s) {
        if (!empty($s['is_hero'])) {
            $heroSessionNo = (int)$s['session_no'];
            break;
        }
    }
}

if ($action === 'save_draft') {
    $draftPayload = [
        'series_id'       => $seriesId,
        'hero_session_no' => $heroSessionNo,
        'series_meta'     => $seriesMeta,
        'sessions'        => $normalizedSessions,
        'updated_at'      => gmdate('Y-m-d\TH:i:s\Z'),
        'updated_by'      => $publisher,
    ];
    if (!sgWebWriteDraft($rootDir, $draftPayload)) {
        jsonResponse(['success' => false, 'error' => 'Failed to save draft atomically.'], 500);
    }

    // Also mirror staged draft changes in catalog if series_id is a staged series
    $catFile = $rootDir . '/data/sgcms_series_catalog.json';
    $catData = sgWebReadJsonFile($catFile, null);
    if (is_array($catData['catalog'] ?? null)) {
        $catChanged = false;
        foreach ($catData['catalog'] as &$catItem) {
            if (($catItem['series_id'] ?? '') === $seriesId && in_array(strtolower((string)($catItem['status'] ?? '')), ['staged', 'draft'], true)) {
                $catItem['series_name']   = $seriesMeta['series_name'] ?: ($catItem['series_name'] ?? $seriesId);
                $catItem['series_meta']   = $seriesMeta;
                $catItem['session_count'] = count($normalizedSessions);
                $catItem['updated_at']    = $draftPayload['updated_at'];
                $catItem['full_sessions'] = $normalizedSessions;
                $catItem['sessions']      = array_map(static function ($s) {
                    return [
                        'session_no'   => $s['session_no'],
                        'id'           => $s['id'],
                        'slug'         => $s['slug'],
                        'title'        => $s['en']['title'] ?? ($s['fa']['title'] ?? ''),
                        'start_utc'    => $s['start_utc'],
                        'event_status' => $s['event_status'],
                    ];
                }, $normalizedSessions);
                $catChanged = true;
                break;
            }
        }
        unset($catItem);
        if ($catChanged) {
            sgWebWriteJsonFile($catFile, $catData);
        }
    }

    jsonResponse([
        'success' => true,
        'action'  => 'save_draft',
        'draft'   => $draftPayload,
        'message' => 'Draft saved cleanly without modifying live public pages.'
    ]);
}

// ── PUBLISH LIVE ATOMICALLY ──────────────────────────────────────────────
$note = trim((string)($body['note'] ?? 'Published via Multilingual Webinar CRM'));
$cleanupOld = !empty($body['cleanup_removed_slugs']);
$result = sgWebPublishLive(
    $rootDir,
    $normalizedSessions,
    $seriesMeta,
    $heroSessionNo,
    [],
    $publisher,
    $note,
    $cleanupOld,
    $liveSessions,
    true
);

jsonResponse([
    'success'         => true,
    'action'          => 'publish_live',
    'series_id'       => $result['series_id'],
    'series_meta'     => $result['series_meta'],
    'sessions'        => $result['sessions'],
    'hero_session_no' => $result['hero_session_no'],
    'history'         => $result['history'],
    'message'         => 'All changes published live and synchronized across EN, AR, FA, and ZH!'
]);
