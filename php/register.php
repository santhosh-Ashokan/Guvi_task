<?php
/**
 * register.php
 * Registers a new user via jQuery AJAX POST.
 *
 * Expects JSON body: { name, email, password }
 * Stores to MySQL using PREPARED STATEMENTS only.
 * Passwords are hashed with password_hash() (bcrypt).
 * Returns JSON: { success: bool, message: string }
 */

require_once 'db.php';

// Only accept POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit();
}

// Parse JSON body
$body = json_decode(file_get_contents('php://input'), true);

$name     = isset($body['name'])     ? trim($body['name'])     : '';
$email    = isset($body['email'])    ? trim($body['email'])    : '';
$password = isset($body['password']) ? $body['password']       : '';

/* ── Server-side Validation ──────────────────────────────── */
if (empty($name)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Full name is required.']);
    exit();
}

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'A valid email address is required.']);
    exit();
}

if (empty($password) || strlen($password) < 6) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters.']);
    exit();
}

/* ── Check if email already exists (MongoDB) ─────────────── */
$userExists = $usersCollection->findOne(['email' => $email]);

if ($userExists) {
    http_response_code(409);
    echo json_encode(['success' => false, 'message' => 'This email is already registered. Please login.']);
    exit();
}

/* ── Hash password ───────────────────────────────────────── */
$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

/* ── Insert user (MongoDB) ─────────────────────────────── */
try {
    $result = $usersCollection->insertOne([
        'name'       => $name,
        'email'      => $email,
        'password'   => $hashedPassword,
        'created_at' => new MongoDB\BSON\UTCDateTime()
    ]);

    http_response_code(201);
    echo json_encode(['success' => true, 'message' => 'Account created successfully! Please login.']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Registration failed: ' . $e->getMessage()]);
}
