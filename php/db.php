<?php
/**
 * db.php
 * Central database connection file.
 * Provides:
 *   - $pdo         : MySQL PDO connection
 *   - $mongoDb     : MongoDB database object
 *   - $redis       : Predis Redis client
 *   - validateSession($token) : validates Bearer token via Redis → returns user_id or null
 *
 * MongoDB PHP library is loaded via Composer autoloader.
 * Redis uses Predis (pure-PHP, no C extension needed).
 * Place vendor/ folder inside php/ directory after running:
 *   composer require mongodb/mongodb predis/predis
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle CORS pre-flight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

/* ── Composer Autoloader ─────────────────────────────────── */
$autoloadPath = __DIR__ . '/vendor/autoload.php';
if (!file_exists($autoloadPath)) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Composer dependencies missing. Run: cd php && composer require mongodb/mongodb predis/predis'
    ]);
    exit();
}
require_once $autoloadPath;

/* ── MongoDB Connection ──────────────────────────────────── */
define('MONGO_URI', 'mongodb://localhost:27017');
define('MONGO_DB',  'Guvi_task');

try {
    if (!class_exists('MongoDB\Client')) {
        throw new Exception("MongoDB PHP library is not installed. Run: composer require mongodb/mongodb");
    }
    $mongoClient = new MongoDB\Client(MONGO_URI);
    $mongoDb     = $mongoClient->selectDatabase(MONGO_DB);
    
    // Collections
    $usersCollection    = $mongoDb->selectCollection('users');
    $profilesCollection = $mongoDb->selectCollection('profiles');
    $sessionsCollection = $mongoDb->selectCollection('sessions');

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'MongoDB connection failed: ' . $e->getMessage()]);
    exit();
}

/* ── Session Validation Helper ───────────────────────────── */
/**
 * Reads the Authorization: Bearer <token> header,
 * looks up the token in MongoDB sessions collection, and returns the stored user_id.
 *
 * @param  MongoDB\Database $mongoDb
 * @return string|null
 */
function validateSession($mongoDb)
{
    $authHeader = '';

    if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
    } elseif (function_exists('getallheaders')) {
        $headers = getallheaders();
        foreach ($headers as $key => $val) {
            if (strtolower($key) === 'authorization') {
                $authHeader = $val;
                break;
            }
        }
    }

    if (empty($authHeader) || !preg_match('/^Bearer\s+(.+)$/i', $authHeader, $m)) {
        return null;
    }

    $token = trim($m[1]);
    $session = $mongoDb->selectCollection('sessions')->findOne(['token' => $token]);

    if ($session && isset($session['expiresat']) && $session['expiresat']->toDateTime() > new DateTime()) {
        return (string)$session['user_id'];
    }

    return null;
}
