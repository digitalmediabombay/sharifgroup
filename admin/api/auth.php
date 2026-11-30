<?php
/**
 * Sharif Group CMS - Authentication API
 * Handles Admin Login, Session Verification, and Logout
 */

require_once __DIR__ . '/db.php';

startSecureSession();
$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? trim($_GET['action']) : '';

// Brute-force protection helpers (max 8 failed attempts per 15 min window)
function getLoginAttemptKey($email) {
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    return hash('sha256', strtolower(trim($ip)) . '|' . strtolower(trim($email)));
}

function readLoginAttempts() {
    $file = __DIR__ . '/.login_attempts.json';
    if (!file_exists($file)) return [];
    $dec = json_decode(@file_get_contents($file), true);
    if (!is_array($dec)) return [];
    $now = time();
    foreach ($dec as $k => $v) {
        if (empty($v['first']) || ($now - (int)$v['first'] > 900)) {
            unset($dec[$k]);
        }
    }
    return $dec;
}

function writeLoginAttempts(array $data) {
    $file = __DIR__ . '/.login_attempts.json';
    @file_put_contents($file, json_encode($data), LOCK_EX);
    @chmod($file, 0600);
}

// ── LOGIN ──────────────────────────────────────────────────────────
if ($method === 'POST' && ($action === 'login' || empty($action))) {
    $body = getJsonBody();
    $email = isset($body['email']) ? trim(strtolower($body['email'])) : '';
    $password = isset($body['password']) ? trim($body['password']) : '';

    if (empty($email) || empty($password)) {
        jsonResponse(['success' => false, 'error' => 'Email and password are required.'], 400);
    }

    $attemptKey = getLoginAttemptKey($email);
    $attempts = readLoginAttempts();
    if (!empty($attempts[$attemptKey]) && ($attempts[$attemptKey]['count'] ?? 0) >= 8) {
        jsonResponse([
            'success' => false,
            'error'   => 'Too many failed login attempts. Please wait 15 minutes and try again.'
        ], 429);
    }

    $db = getDb(true);
    $user = null;
    $userCount = null;
    if ($db !== null) {
        try {
            $userCount = (int)$db->query("SELECT COUNT(*) FROM cms_users")->fetchColumn();
            $stmt = $db->prepare("SELECT id, email, password_hash, name, role FROM cms_users WHERE LOWER(email) = ? LIMIT 1");
            $stmt->execute([$email]);
            $user = $stmt->fetch();
        } catch (Throwable $e) {
            $user = null;
        }
    }

    $authenticated = false;

    if ($user) {
        // Strictly verify BCrypt hash stored in DB (no hardcoded backdoor overrides)
        if (password_verify($password, $user['password_hash'])) {
            $authenticated = true;
        }
    } elseif ($userCount === 0 && $email === 'admin@sharifgroup.ae') {
        // Initial setup ONLY when cms_users table is completely empty
        if ($password === 'SharifCMS@2026') {
            $authenticated = true;
            $user = [
                'id'    => 1,
                'email' => 'admin@sharifgroup.ae',
                'name'  => 'Sharif Group Administrator',
                'role'  => 'Admin'
            ];
            if ($db !== null) {
                try {
                    $ins = $db->prepare("INSERT INTO cms_users (email, password_hash, name, role) VALUES (?, ?, ?, ?)");
                    $ins->execute([$email, password_hash($password, PASSWORD_BCRYPT), $user['name'], $user['role']]);
                    $chk = $db->prepare("SELECT id FROM cms_users WHERE LOWER(email) = ? LIMIT 1");
                    $chk->execute([$email]);
                    $r = $chk->fetch();
                    if ($r && !empty($r['id'])) {
                        $user['id'] = (int)$r['id'];
                    }
                } catch (Throwable $e) {}
            }
        }
    }

    if ($authenticated) {
        // Clear rate limit counter and rotate PHP session ID to prevent session fixation
        if (isset($attempts[$attemptKey])) {
            unset($attempts[$attemptKey]);
            writeLoginAttempts($attempts);
        }
        @session_regenerate_id(true);

        $token = bin2hex(random_bytes(32));
        $_SESSION['sgcms_user'] = [
            'id'    => $user['id'],
            'email' => $user['email'],
            'name'  => $user['name'],
            'role'  => $user['role']
        ];
        $_SESSION['sgcms_token'] = $token;

        // Persist to server token cache (48h TTL)
        saveCachedToken($token, $_SESSION['sgcms_user']);

        jsonResponse([
            'success' => true,
            'message' => 'Authentication successful.',
            'token'   => $token,
            'user'    => $_SESSION['sgcms_user']
        ]);
    } else {
        // Record failed attempt
        $cur = $attempts[$attemptKey] ?? ['count' => 0, 'first' => time()];
        $cur['count'] = (int)$cur['count'] + 1;
        $attempts[$attemptKey] = $cur;
        writeLoginAttempts($attempts);

        jsonResponse([
            'success' => false,
            'error'   => 'Invalid email or password.'
        ], 401);
    }
}

// ── SESSION STATUS ────────────────────────────────────────────────
if ($method === 'GET' && $action === 'status') {
    $token = extractAuthTokenFromRequest();
    if (!empty($_SESSION['sgcms_user'])) {
        $sessTok = $_SESSION['sgcms_token'] ?? '';
        $cached = getCachedTokens();
        if (!empty($sessTok) && !isset($cached[$sessTok])) {
            $_SESSION = [];
            jsonResponse(['authenticated' => false]);
        }
        jsonResponse([
            'authenticated' => true,
            'user'          => $_SESSION['sgcms_user']
        ]);
    } elseif (!empty($token)) {
        $cached = getCachedTokens();
        if (isset($cached[$token]) && !empty($cached[$token]['user'])) {
            $_SESSION['sgcms_user'] = $cached[$token]['user'];
            $_SESSION['sgcms_token'] = $token;
            jsonResponse([
                'authenticated' => true,
                'user'          => $cached[$token]['user']
            ]);
        }
    }
    jsonResponse(['authenticated' => false]);
}

// ── LOGOUT ────────────────────────────────────────────────────────
if ($method === 'POST' && $action === 'logout') {
    $reqToken = extractAuthTokenFromRequest();
    if (!empty($_SESSION['sgcms_token'])) {
        revokeCachedToken($_SESSION['sgcms_token']);
    }
    if (!empty($reqToken)) {
        revokeCachedToken($reqToken);
    }
    $_SESSION = [];
    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000,
            $params["path"], $params["domain"],
            $params["secure"], $params["httponly"]
        );
    }
    session_destroy();

    jsonResponse([
        'success' => true,
        'message' => 'Successfully logged out.'
    ]);
}

// ── CHANGE PASSWORD / EMAIL ───────────────────────────────────────
if ($method === 'POST' && $action === 'change_password') {
    $adminUser = requireAdminAuth();

    $body        = getJsonBody();
    $currentPass = isset($body['current_password']) ? trim($body['current_password']) : '';
    $newEmail    = isset($body['new_email'])    ? trim(strtolower($body['new_email'])) : '';
    $newPass     = isset($body['new_password']) ? trim($body['new_password']) : '';

    if (empty($currentPass)) {
        jsonResponse(['success' => false, 'error' => 'Current password is required.'], 400);
    }

    $userId    = $adminUser['id'] ?? null;
    $sessEmail = strtolower($adminUser['email'] ?? '');
    $db        = getDb();

    // Fetch current user from DB by ID or fallback to email
    $user = null;
    if ($userId) {
        $stmt = $db->prepare("SELECT id, password_hash, email FROM cms_users WHERE id = ? LIMIT 1");
        $stmt->execute([$userId]);
        $user = $stmt->fetch();
    }
    if (!$user && !empty($sessEmail)) {
        $stmt = $db->prepare("SELECT id, password_hash, email FROM cms_users WHERE LOWER(email) = ? LIMIT 1");
        $stmt->execute([$sessEmail]);
        $user = $stmt->fetch();
        if ($user) {
            $userId = (int)$user['id'];
            $_SESSION['sgcms_user']['id'] = $userId;
        }
    }

    $validPass = ($user && password_verify($currentPass, $user['password_hash']));

    if (!$validPass) {
        jsonResponse(['success' => false, 'error' => 'Current password is incorrect.'], 403);
    }

    // Build update fields
    $fields = [];
    $params = [];

    if (!empty($newEmail)) {
        // Check email not taken by another user
        $chk = $db->prepare("SELECT id FROM cms_users WHERE LOWER(email) = ? AND id != ? LIMIT 1");
        $chk->execute([$newEmail, $userId]);
        if ($chk->fetch()) {
            jsonResponse(['success' => false, 'error' => 'That email is already in use.'], 409);
        }
        $fields[] = 'email = ?';
        $params[] = $newEmail;
    }

    if (!empty($newPass)) {
        if (strlen($newPass) < 8) {
            jsonResponse(['success' => false, 'error' => 'New password must be at least 8 characters.'], 400);
        }
        $fields[] = 'password_hash = ?';
        $params[] = password_hash($newPass, PASSWORD_BCRYPT);
    }

    if (empty($fields)) {
        jsonResponse(['success' => false, 'error' => 'No changes provided.'], 400);
    }

    $params[] = $userId;
    $upd = $db->prepare("UPDATE cms_users SET " . implode(', ', $fields) . " WHERE id = ?");
    $upd->execute($params);

    // Revoke prior cached tokens on credential change & issue a fresh token for active session
    revokeUserTokens($user['email'] ?? $sessEmail);
    if (!empty($newEmail)) {
        $_SESSION['sgcms_user']['email'] = $newEmail;
    }
    if (!empty($_SESSION['sgcms_user'])) {
        $freshToken = bin2hex(random_bytes(32));
        $_SESSION['sgcms_token'] = $freshToken;
        saveCachedToken($freshToken, $_SESSION['sgcms_user']);
    }

    jsonResponse(['success' => true, 'message' => 'Credentials updated successfully.']);
}

jsonResponse(['error' => 'Endpoint action not supported.'], 404);
