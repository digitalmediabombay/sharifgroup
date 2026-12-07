<?php
/**
 * Sharif Group CMS - Database Connection & API Utility Core
 */

require_once __DIR__ . '/config.php';

// Set Standard JSON & CORS Headers
header('Content-Type: application/json; charset=utf-8');
$allowedOrigin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
$requestHost = isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '';
$originHost = !empty($allowedOrigin) ? parse_url($allowedOrigin, PHP_URL_HOST) : '';
$isAllowedOrigin = false;
if (!empty($allowedOrigin)) {
    if ($originHost === $requestHost ||
        preg_match('/\.vercel\.app$/i', $originHost) ||
        $originHost === 'localhost' ||
        $originHost === '127.0.0.1' ||
        $originHost === 'sharifgroup.ae' ||
        $originHost === 'www.sharifgroup.ae') {
        $isAllowedOrigin = true;
    }
}
if ($isAllowedOrigin) {
    header('Access-Control-Allow-Origin: ' . $allowedOrigin);
    header('Access-Control-Allow-Credentials: true');
}
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-CMS-Token, X-Auth-Token');

// Respond to preflight OPTIONS requests immediately
if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

/**
 * Singleton Database Connection with Auto-Schema Setup
 * @param bool $silentFail If true, returns null instead of exiting with 500 JSON
 * @return PDO|null
 */
function getDb($silentFail = false) {
    static $pdo = null;
    static $schemaChecked = false;

    if ($pdo !== null) {
        return $pdo;
    }

    try {
        if (!class_exists('PDO') || !in_array('mysql', PDO::getAvailableDrivers())) {
            throw new Exception('PDO MySQL driver is not installed or enabled in this PHP environment.');
        }

        $dsn = sprintf(
            'mysql:host=%s;dbname=%s;charset=%s',
            DB_HOST,
            DB_NAME,
            defined('DB_CHARSET') ? DB_CHARSET : 'utf8mb4'
        );

        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
            PDO::ATTR_TIMEOUT            => 3
        ];
        if (defined('PDO::MYSQL_ATTR_INIT_COMMAND')) {
            $options[PDO::MYSQL_ATTR_INIT_COMMAND] = "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci";
        }

        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);

        // Self-heal: Automatically ensure required CMS tables exist without requiring manual SQL imports
        if (!$schemaChecked) {
            initDatabaseSchema($pdo);
            $schemaChecked = true;
        }

        return $pdo;
    } catch (Throwable $e) {
        error_log('[SharifCMS DB Error] ' . $e->getMessage());
        if ($silentFail) {
            return null;
        }
        jsonResponse([
            'success' => false,
            'error'   => 'Database connection failed: ' . $e->getMessage(),
            'hint'    => 'Please verify DB_HOST, DB_NAME, DB_USER, and DB_PASS in admin/api/config.php.'
        ], 500);
    }
}

/**
 * Ensures all required tables exist in the database and seeds default admin if needed.
 */
function initDatabaseSchema(PDO $pdo) {
    try {
        // 1. cms_users
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS cms_users (
                id INT(11) NOT NULL AUTO_INCREMENT,
                email VARCHAR(191) COLLATE utf8mb4_unicode_ci NOT NULL,
                password_hash VARCHAR(255) COLLATE utf8mb4_unicode_ci NOT NULL,
                name VARCHAR(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Administrator',
                role VARCHAR(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Admin',
                created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
                UNIQUE KEY email (email)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");

        // 2. cms_content - note: live_data is nullable so draft saves never fail
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS cms_content (
                id INT(11) NOT NULL AUTO_INCREMENT,
                content_key VARCHAR(100) COLLATE utf8mb4_unicode_ci NOT NULL,
                draft_data LONGTEXT COLLATE utf8mb4_unicode_ci NOT NULL,
                live_data LONGTEXT COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
                updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                published_at DATETIME DEFAULT NULL,
                PRIMARY KEY (id),
                UNIQUE KEY content_key (content_key)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");

        // 3. cms_publish_log
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS cms_publish_log (
                id INT(11) NOT NULL AUTO_INCREMENT,
                version VARCHAR(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '3.0.0',
                publisher VARCHAR(100) COLLATE utf8mb4_unicode_ci NOT NULL,
                published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                summary TEXT COLLATE utf8mb4_unicode_ci,
                PRIMARY KEY (id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");

        // 4. cms_media
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS cms_media (
                id INT(11) NOT NULL AUTO_INCREMENT,
                filename VARCHAR(255) COLLATE utf8mb4_unicode_ci NOT NULL,
                filepath VARCHAR(255) COLLATE utf8mb4_unicode_ci NOT NULL,
                file_type VARCHAR(50) COLLATE utf8mb4_unicode_ci NOT NULL,
                file_size INT(11) NOT NULL DEFAULT '0',
                uploaded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");

        // Seed default administrator if cms_users has 0 rows
        $count = $pdo->query("SELECT COUNT(*) FROM cms_users")->fetchColumn();
        if ((int)$count === 0) {
            $defPass = password_hash('SharifCMS@2026', PASSWORD_BCRYPT);
            $stmt = $pdo->prepare("INSERT INTO cms_users (email, password_hash, name, role) VALUES (?, ?, ?, ?)");
            $stmt->execute(['admin@sharifgroup.ae', $defPass, 'Sharif Group Administrator', 'Admin']);
        }
    } catch (Exception $e) {
        error_log('[SharifCMS Schema Init Warning] ' . $e->getMessage());
    }
}

/**
 * Return JSON response and exit
 */
function jsonResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit();
}

/**
 * Safely parse incoming JSON body from POST/PUT
 */
function getJsonBody() {
    static $parsed = null;
    if ($parsed !== null) {
        return $parsed;
    }
    $raw = file_get_contents('php://input');
    if (!$raw && !empty($GLOBALS['HTTP_RAW_POST_DATA'])) {
        $raw = $GLOBALS['HTTP_RAW_POST_DATA'];
    }
    if (!$raw && php_sapi_name() === 'cli' && defined('STDIN')) {
        $raw = @stream_get_contents(STDIN);
    }
    if (!$raw) {
        $parsed = [];
        return $parsed;
    }
    $decoded = json_decode($raw, true);
    $parsed = is_array($decoded) ? $decoded : [];
    return $parsed;
}

/**
 * Initialize PHP session safely
 */
function startSecureSession() {
    if (session_status() === PHP_SESSION_NONE) {
        ini_set('session.cookie_httponly', 1);
        ini_set('session.use_only_cookies', 1);
        if (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') {
            ini_set('session.cookie_secure', 1);
        }
        @session_start();
    }
}

/**
 * Read, write, or revoke tokens in server-side token cache (7-day TTL)
 * Supports stateless / cPanel multi-process FastCGI auth safely
 */
define('SGCMS_TOKEN_TTL_SECONDS', 86400 * 7);

function getCachedTokens() {
    $file = __DIR__ . '/.auth_tokens.json';
    if (!file_exists($file)) return [];
    $raw = @file_get_contents($file);
    $dec = json_decode($raw, true);
    if (!is_array($dec)) return [];
    $now = time();
    foreach ($dec as $t => $info) {
        if (empty($info['created']) || ($now - (int)$info['created'] > SGCMS_TOKEN_TTL_SECONDS)) {
            unset($dec[$t]);
        }
    }
    return $dec;
}

function saveCachedToken($token, $user) {
    $file = __DIR__ . '/.auth_tokens.json';
    $tokens = getCachedTokens();
    $tokens[$token] = [
        'user'    => $user,
        'created' => time()
    ];
    @file_put_contents($file, json_encode($tokens, JSON_UNESCAPED_UNICODE), LOCK_EX);
    @chmod($file, 0600);
}

function revokeCachedToken($token) {
    if (empty($token) || !is_string($token)) return;
    $file = __DIR__ . '/.auth_tokens.json';
    if (!file_exists($file)) return;
    $tokens = getCachedTokens();
    if (isset($tokens[$token])) {
        unset($tokens[$token]);
        @file_put_contents($file, json_encode($tokens, JSON_UNESCAPED_UNICODE), LOCK_EX);
        @chmod($file, 0600);
    }
}

function revokeUserTokens($email) {
    if (empty($email)) return;
    $target = strtolower(trim($email));
    $file = __DIR__ . '/.auth_tokens.json';
    if (!file_exists($file)) return;
    $tokens = getCachedTokens();
    $changed = false;
    foreach ($tokens as $t => $info) {
        $uEmail = strtolower(trim($info['user']['email'] ?? ''));
        if ($uEmail === $target) {
            unset($tokens[$t]);
            $changed = true;
        }
    }
    if ($changed) {
        @file_put_contents($file, json_encode($tokens, JSON_UNESCAPED_UNICODE), LOCK_EX);
        @chmod($file, 0600);
    }
}

/**
 * Extract CMS auth token from headers or request body (query string tokens disallowed).
 */
function extractAuthTokenFromRequest() {
    $token = '';
    $authHeader = '';

    if (function_exists('getallheaders')) {
        $rawHeaders = getallheaders();
        if (is_array($rawHeaders)) {
            $headers = array_change_key_case($rawHeaders, CASE_LOWER);
            if (!empty($headers['authorization'])) {
                $authHeader = $headers['authorization'];
            }
            if (!$authHeader && !empty($headers['x-cms-token'])) {
                $token = trim((string)$headers['x-cms-token']);
            }
            if (!$authHeader && !$token && !empty($headers['x-auth-token'])) {
                $token = trim((string)$headers['x-auth-token']);
            }
        }
    }
    if (!$authHeader && isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
    }
    if (!$authHeader && isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    }

    if ($authHeader && preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
        $token = trim($matches[1]);
    }
    if (!$token && isset($_SERVER['HTTP_X_CMS_TOKEN'])) {
        $token = trim($_SERVER['HTTP_X_CMS_TOKEN']);
    }
    if (!$token && isset($_SERVER['HTTP_X_AUTH_TOKEN'])) {
        $token = trim($_SERVER['HTTP_X_AUTH_TOKEN']);
    }
    if (!$token) {
        $body = getJsonBody();
        if (!empty($body['token'])) {
            $token = trim($body['token']);
        }
    }
    if (!$token && !empty($_POST['token'])) {
        $token = trim($_POST['token']);
    }

    return $token;
}

function verifyAuthorizedUserRole($user, array $allowedRoles) {
    if (!is_array($user)) {
        return false;
    }
    $role = strtolower(trim($user['role'] ?? ''));
    if ($role === '') {
        return false;
    }
    $allowedLower = array_map(function($r) {
        return strtolower(trim($r));
    }, $allowedRoles);
    return in_array($role, $allowedLower, true);
}

/**
 * Verify whether caller is an authenticated & authorized administrator.
 * Supports: PHP Session, Bearer Header, X-CMS-Token, and JSON/POST Body token.
 * Enforces RBAC role membership on every call.
 */
function requireAdminAuth(array $allowedRoles = ['Admin', 'Super Admin', 'SuperAdmin', 'Editor']) {
    startSecureSession();

    // 1. Valid PHP Session
    if (!empty($_SESSION['sgcms_user']) && is_array($_SESSION['sgcms_user'])) {
        // If session holds an expired/revoked token, clear stale session and fall through to check request header/body token
        $sessTok = $_SESSION['sgcms_token'] ?? '';
        $sessionValid = true;
        if (!empty($sessTok)) {
            $cached = getCachedTokens();
            if (!isset($cached[$sessTok])) {
                $_SESSION = [];
                $sessionValid = false;
            }
        }
        if ($sessionValid) {
            if (!verifyAuthorizedUserRole($_SESSION['sgcms_user'], $allowedRoles)) {
                jsonResponse(['success' => false, 'error' => 'Insufficient permissions for this resource.', 'code' => 403], 403);
            }
            return $_SESSION['sgcms_user'];
        }
    }

    // 2. Extract Token from headers or body
    $token = extractAuthTokenFromRequest();

    // 3. Strictly Verify Token against session or authorized server token cache
    if (!empty($token)) {
        if (!empty($_SESSION['sgcms_token']) && hash_equals($_SESSION['sgcms_token'], $token) && !empty($_SESSION['sgcms_user'])) {
            if (!verifyAuthorizedUserRole($_SESSION['sgcms_user'], $allowedRoles)) {
                jsonResponse(['success' => false, 'error' => 'Insufficient permissions for this resource.', 'code' => 403], 403);
            }
            return $_SESSION['sgcms_user'];
        }

        $cached = getCachedTokens();
        if (isset($cached[$token]) && !empty($cached[$token]['user']) && is_array($cached[$token]['user'])) {
            $cachedUser = $cached[$token]['user'];
            if (!verifyAuthorizedUserRole($cachedUser, $allowedRoles)) {
                jsonResponse(['success' => false, 'error' => 'Insufficient permissions for this resource.', 'code' => 403], 403);
            }
            $_SESSION['sgcms_user'] = $cachedUser;
            $_SESSION['sgcms_token'] = $token;
            return $cachedUser;
        }
    }

    // 4. Unauthenticated - Deny access
    jsonResponse([
        'success' => false,
        'error'   => 'Authentication required. Please log in to Sharif Group CMS.',
        'code'    => 401
    ], 401);
}

/**
 * Safely writes JSON content snapshot to disk
 * Primary public snapshot is saved to /assets/data/published_content.json
 */
function writePublishedSnapshot(array $data) {
    $primaryFile = dirname(dirname(__DIR__)) . '/assets/data/published_content.json';
    $legacyFile  = __DIR__ . '/published_content.json';

    $dir = dirname($primaryFile);
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }

    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
    $success = false;

    // 1. Write to primary public location (/assets/data/)
    $tmp = $primaryFile . '.tmp.' . bin2hex(random_bytes(4));
    if (@file_put_contents($tmp, $json) !== false) {
        @rename($tmp, $primaryFile);
        @chmod($primaryFile, 0666);
        $success = true;
    } else {
        $res = @file_put_contents($primaryFile, $json, LOCK_EX);
        if ($res !== false) {
            @chmod($primaryFile, 0666);
            $success = true;
        }
    }

    // 2. Mirror to legacy location for admin compatibility
    @file_put_contents($legacyFile, $json, LOCK_EX);
    @chmod($legacyFile, 0666);

    return $success;
}

function writeDraftSnapshot(array $data) {
    $file = __DIR__ . '/draft_content.json';
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
    $tmp = $file . '.tmp.' . bin2hex(random_bytes(4));
    if (@file_put_contents($tmp, $json) !== false) {
        @rename($tmp, $file);
        @chmod($file, 0666);
        return true;
    }
    $res = @file_put_contents($file, $json, LOCK_EX);
    if ($res !== false) {
        @chmod($file, 0666);
        return true;
    }
    return false;
}

function readPublishedSnapshot() {
    $primaryFile = dirname(dirname(__DIR__)) . '/assets/data/published_content.json';
    $legacyFile  = __DIR__ . '/published_content.json';

    foreach ([$primaryFile, $legacyFile] as $file) {
        if (!file_exists($file)) continue;
        $raw = @file_get_contents($file);
        if (!$raw) continue;
        $dec = json_decode($raw, true);
        if (is_array($dec) && !empty($dec)) {
            return $dec;
        }
    }
    return [];
}

function readDraftSnapshot() {
    $file = __DIR__ . '/draft_content.json';
    if (!file_exists($file)) return [];
    $raw = @file_get_contents($file);
    if (!$raw) return [];
    $dec = json_decode($raw, true);
    return is_array($dec) ? $dec : [];
}

/**
 * Unwrap JSON-encoded CMS array payloads safely (handles double-encoded DB strings).
 */
function decodeCmsBlogJsonList($raw) {
    $val = $raw;
    $depth = 0;
    while (is_string($val) && $depth < 5) {
        $trimmed = trim($val);
        if ($trimmed === '' || ($trimmed[0] !== '[' && $trimmed[0] !== '{' && $trimmed[0] !== '"')) {
            break;
        }
        $dec = json_decode($trimmed, true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            break;
        }
        $val = $dec;
        $depth++;
    }
    return is_array($val) ? $val : [];
}

/**
 * Compute lightweight signature for comparing blog lists before writing disk snapshots.
 */
function computeBlogListSignature(array $blogs) {
    $sig = [];
    foreach ($blogs as $item) {
        if (!is_array($item)) continue;
        $sig[] = [
            strtolower(trim((string)($item['id'] ?? ''))),
            strtolower(trim((string)($item['slug'] ?? ($item['en']['slug'] ?? '')))),
            (string)($item['status'] ?? ($item['status_en'] ?? '')),
            (string)($item['updated_at'] ?? ''),
            (string)($item['publish_date'] ?? '')
        ];
    }
    return md5(json_encode($sig, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
}

/**
 * Merge two blog arrays (MySQL primary + disk JSON secondary) while skipping blacklisted slugs/IDs.
 */
function mergeBlogCollections(array $primary, array $secondary, array $deletedMap = []) {
    $out = [];
    $idIndex = [];
    $slugIndex = [];

    $pickBackfill = function(array $base, array $extra) {
        foreach (['en', 'ar', 'fa', 'zh'] as $lng) {
            if (empty($extra[$lng]) || !is_array($extra[$lng])) continue;
            if (!isset($base[$lng]) || !is_array($base[$lng])) $base[$lng] = [];
            foreach (['title', 'body', 'excerpt', 'meta_title', 'meta_desc', 'slug'] as $fld) {
                $curVal = trim((string)($base[$lng][$fld] ?? ''));
                $altVal = trim((string)($extra[$lng][$fld] ?? ''));
                if ($curVal === '' && $altVal !== '') {
                    $base[$lng][$fld] = $extra[$lng][$fld];
                }
            }
            if (empty($base[$lng]['faqs']) && !empty($extra[$lng]['faqs']) && is_array($extra[$lng]['faqs'])) {
                $base[$lng]['faqs'] = $extra[$lng]['faqs'];
            }
        }
        return $base;
    };

    foreach ([$primary, $secondary] as $list) {
        foreach ($list as $item) {
            if (!is_array($item)) continue;
            if (!empty($item['deleted']) || strtolower((string)($item['status'] ?? '')) === 'deleted') {
                continue;
            }
            $idNorm = strtolower(trim((string)($item['id'] ?? '')));
            $slugNorm = strtolower(trim((string)($item['slug'] ?? ($item['en']['slug'] ?? ''))));
            $enSlugNorm = strtolower(trim((string)($item['en']['slug'] ?? '')));

            if ($idNorm !== '' && isset($deletedMap[$idNorm])) continue;
            if ($slugNorm !== '' && isset($deletedMap[$slugNorm])) continue;
            if ($enSlugNorm !== '' && isset($deletedMap[$enSlugNorm])) continue;
            if ($idNorm === '' && $slugNorm === '' && $enSlugNorm === '') continue;

            $matchIdx = null;
            if ($idNorm !== '' && isset($idIndex[$idNorm])) {
                $matchIdx = $idIndex[$idNorm];
            } elseif ($slugNorm !== '' && isset($slugIndex[$slugNorm])) {
                $matchIdx = $slugIndex[$slugNorm];
            } elseif ($enSlugNorm !== '' && isset($slugIndex[$enSlugNorm])) {
                $matchIdx = $slugIndex[$enSlugNorm];
            }

            if ($matchIdx === null) {
                $newIdx = count($out);
                $out[] = $item;
                if ($idNorm !== '') $idIndex[$idNorm] = $newIdx;
                if ($slugNorm !== '') $slugIndex[$slugNorm] = $newIdx;
                if ($enSlugNorm !== '') $slugIndex[$enSlugNorm] = $newIdx;
            } else {
                $cur = $out[$matchIdx];
                $curTs = strtotime((string)($cur['updated_at'] ?? '1970-01-01')) ?: 0;
                $candTs = strtotime((string)($item['updated_at'] ?? '1970-01-01')) ?: 0;
                if ($candTs > $curTs) {
                    $out[$matchIdx] = $pickBackfill($item, $cur);
                } else {
                    $out[$matchIdx] = $pickBackfill($cur, $item);
                }
            }
        }
    }

    return array_values($out);
}

/**
 * Load synchronized blog stores combining disk JSON snapshots with MySQL cms_content.
 * Optionally self-heals stale disk JSON snapshots when MySQL contains newer or missing entries.
 */
function readSyncedBlogStores($syncDiskOnRecovery = true) {
    $pubSnapshot   = readPublishedSnapshot();
    $draftSnapshot = readDraftSnapshot();

    $diskPubBlogs   = is_array($pubSnapshot['sgcms_blog'] ?? null) ? $pubSnapshot['sgcms_blog'] : [];
    $diskDraftBlogs = is_array($draftSnapshot['sgcms_blog'] ?? null) ? $draftSnapshot['sgcms_blog'] : [];

    $dbLiveBlogs  = [];
    $dbDraftBlogs = [];
    $dbDeleted    = [];

    try {
        $pdo = getDb(true);
        if ($pdo) {
            $stmt = $pdo->query("SELECT content_key, draft_data, live_data FROM cms_content WHERE content_key IN ('sgcms_blog', 'sgcms_deleted_slugs')");
            $rows = $stmt ? $stmt->fetchAll() : [];
            foreach ($rows as $row) {
                $cKey = $row['content_key'] ?? '';
                if ($cKey === 'sgcms_blog') {
                    $dbLiveBlogs  = decodeCmsBlogJsonList($row['live_data'] ?? '');
                    $dbDraftBlogs = decodeCmsBlogJsonList($row['draft_data'] ?? '');
                } elseif ($cKey === 'sgcms_deleted_slugs') {
                    $dbDeleted = array_merge(
                        $dbDeleted,
                        decodeCmsBlogJsonList($row['live_data'] ?? ''),
                        decodeCmsBlogJsonList($row['draft_data'] ?? '')
                    );
                }
            }
        }
    } catch (Throwable $e) {
        error_log('[SharifCMS SyncedBlogStores Warning] ' . $e->getMessage());
    }

    $rawDeleted = array_merge(
        is_array($pubSnapshot['sgcms_deleted_slugs'] ?? null) ? $pubSnapshot['sgcms_deleted_slugs'] : [],
        is_array($draftSnapshot['sgcms_deleted_slugs'] ?? null) ? $draftSnapshot['sgcms_deleted_slugs'] : [],
        $dbDeleted
    );

    $deletedMap = [];
    foreach ($rawDeleted as $ds) {
        if (!is_string($ds) && !is_numeric($ds)) continue;
        $norm = strtolower(trim((string)$ds));
        if ($norm !== '') {
            $deletedMap[$norm] = true;
        }
    }
    $deletedList = array_keys($deletedMap);

    $mergedPublished = mergeBlogCollections($dbLiveBlogs, $diskPubBlogs, $deletedMap);
    sortBlogsNewestFirst($mergedPublished);
    $mergedDrafts    = mergeBlogCollections($dbDraftBlogs, $diskDraftBlogs, $deletedMap);

    $pubSnapshot['sgcms_blog']            = $mergedPublished;
    $pubSnapshot['sgcms_deleted_slugs']   = $deletedList;
    $draftSnapshot['sgcms_blog']          = $mergedDrafts;
    $draftSnapshot['sgcms_deleted_slugs'] = $deletedList;

    if ($syncDiskOnRecovery) {
        if (computeBlogListSignature($mergedPublished) !== computeBlogListSignature($diskPubBlogs)) {
            writePublishedSnapshot($pubSnapshot);
        }
        if (computeBlogListSignature($mergedDrafts) !== computeBlogListSignature($diskDraftBlogs)) {
            writeDraftSnapshot($draftSnapshot);
        }
    }

    return [
        'pubSnapshot'   => $pubSnapshot,
        'draftSnapshot' => $draftSnapshot,
        'published'     => $mergedPublished,
        'drafts'        => $mergedDrafts,
        'deletedMap'    => $deletedMap,
        'deletedList'   => $deletedList
    ];
}

/**
 * Parse a YYYY-MM-DD (or human-readable date) string into a midnight Unix timestamp.
 */
function parseBlogDayTimestamp($dateStr) {
    $raw = trim((string)$dateStr);
    if ($raw === '') return 0;
    if (preg_match('/^(\d{4}-\d{2}-\d{2})/', $raw, $m)) {
        $ts = strtotime($m[1] . ' 00:00:00');
        return $ts !== false ? $ts : 0;
    }
    $ts = strtotime($raw);
    if ($ts === false) return 0;
    return strtotime(date('Y-m-d', $ts) . ' 00:00:00') ?: 0;
}

/**
 * Comparator sorting blog items newest-first by publish_date, breaking ties via published_at then updated_at.
 */
function compareBlogsNewestFirst($a, $b) {
    $da = parseBlogDayTimestamp(is_array($a) ? ($a['publish_date'] ?? '') : '');
    $db = parseBlogDayTimestamp(is_array($b) ? ($b['publish_date'] ?? '') : '');
    if ($db !== $da) {
        return $db <=> $da;
    }

    $taRaw = is_array($a) ? (trim((string)($a['published_at'] ?? '')) ?: trim((string)($a['updated_at'] ?? ''))) : '';
    $tbRaw = is_array($b) ? (trim((string)($b['published_at'] ?? '')) ?: trim((string)($b['updated_at'] ?? ''))) : '';
    $ta = $taRaw !== '' ? (strtotime($taRaw) ?: 0) : 0;
    $tb = $tbRaw !== '' ? (strtotime($tbRaw) ?: 0) : 0;
    if ($tb !== $ta) {
        return $tb <=> $ta;
    }

    return 0;
}

/**
 * Sort a blog collection in-place newest-first.
 */
function sortBlogsNewestFirst(array &$blogs) {
    usort($blogs, 'compareBlogsNewestFirst');
}
