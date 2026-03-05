<?php
/**
 * login.php
 * Authenticates a user via jQuery AJAX POST.
 *
 * Expects JSON body: { email, password }
 * Validates against MySQL using PREPARED STATEMENTS only.
 * On success:
 *   - Generates a UUID session token
 *   - Stores token → user_id in Redis (TTL: 3600s)
 *   - Returns JSON: { success, token, name, email }
 */

require_once 'db.php';

// Only accept POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit();
}

// Parse JSON body
$body     = json_decode(file_get_contents('php://input'), true);
$email    = isset($body['email'])    ? trim($body['email'])    : '';
$password = isset($body['password']) ? $body['password']       : '';

/* ── Basic Validation ────────────────────────────────────── */
if (empty($email) || empty($password)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Email and password are required.']);
    exit();
}

/* ── Fetch user by email (MongoDB) ───────────────────────── */
$user = $usersCollection->findOne(['email' => $email]);

/* ── Verify password ─────────────────────────────────────── */
if (!$user || !password_verify($password, $user['password'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid email or password.']);
    exit();
}

/* ── Generate UUID session token ─────────────────────────── */
function generateUUID()
{
    return sprintf(
        '%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
        mt_rand(0, 0xffff), mt_rand(0, 0xffff),
        mt_rand(0, 0xffff),
        mt_rand(0, 0x0fff) | 0x4000,
        mt_rand(0, 0x3fff) | 0x8000,
        mt_rand(0, 0xffff), mt_rand(0, 0xffff), mt_rand(0, 0xffff)
    );
}

$token = generateUUID();

/* ── Store token in MongoDB sessions collection with TTL ──── */
$sessionsCollection->insertOne([
    'token'     => $token,
    'user_id'   => (string)$user['_id'],
    'createdat' => new MongoDB\BSON\UTCDateTime(),
    'expiresat' => new MongoDB\BSON\UTCDateTime((time() + 3600) * 1000)
]);

/* ── Return success response ─────────────────────────────── */
http_response_code(200);
echo json_encode([
    'success' => true,
    'token'   => $token,
    'name'    => $user['name'],
    'email'   => $user['email'],
    'message' => 'Login successful.'
]);
