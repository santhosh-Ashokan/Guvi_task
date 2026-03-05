<?php
/**
 * profile.php
 * GET  → Fetch profile (MySQL account info + MongoDB profile details)
 * POST → Update MongoDB profile fields
 *
 * Every request must include header: Authorization: Bearer <token>
 * Token is validated against Redis. Invalid/expired → 401.
 *
 * MongoDB collection: Guvi_task.profiles
 * Document shape: { user_id, email, age, dob, contact, address, bio }
 */

require_once 'db.php';

/* ── Validate session token ──────────────────────────────── */
$userId = validateSession($mongoDb);
if (!$userId) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized. Please login again.']);
    exit();
}

/* ── Fetch user row from MongoDB ─────────────────────────── */
$user = $usersCollection->findOne(['_id' => new MongoDB\BSON\ObjectId($userId)]);

if (!$user) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'User account not found.']);
    exit();
}

/* ── GET: return profile ─────────────────────────────────── */
if ($_SERVER['REQUEST_METHOD'] === 'GET') {

    // Find profile document by user_id
    $profileDoc = $profilesCollection->findOne(['user_id' => $userId]);

    $profile = [
        'user_id' => $userId,
        'name'    => $user['name'],
        'email'   => $user['email'],
        'age'     => $profileDoc ? (string)($profileDoc['age']     ?? '') : '',
        'dob'     => $profileDoc ? (string)($profileDoc['dob']     ?? '') : '',
        'contact' => $profileDoc ? (string)($profileDoc['contact'] ?? '') : '',
        'address' => $profileDoc ? (string)($profileDoc['address'] ?? '') : '',
        'bio'     => $profileDoc ? (string)($profileDoc['bio']     ?? '') : '',
    ];

    http_response_code(200);
    echo json_encode(['success' => true, 'profile' => $profile]);
    exit();
}

/* ── POST: update / upsert profile ──────────────────────── */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $body    = json_decode(file_get_contents('php://input'), true);
    $age     = isset($body['age'])     ? trim($body['age'])     : '';
    $dob     = isset($body['dob'])     ? trim($body['dob'])     : '';
    $contact = isset($body['contact']) ? trim($body['contact']) : '';
    $address = isset($body['address']) ? trim($body['address']) : '';
    $bio     = isset($body['bio'])     ? trim($body['bio'])     : '';

    // Basic validation for contact number (digits only, 7-15 chars)
    if (!empty($contact) && !preg_match('/^\d{7,15}$/', $contact)) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Contact number must be 7–15 digits.']);
        exit();
    }

    // Build update document
    $updateData = [
        'user_id' => $userId,
        'email'   => $user['email'],
        'age'     => $age,
        'dob'     => $dob,
        'contact' => $contact,
        'address' => $address,
        'bio'     => $bio,
    ];

    // Upsert: insert if not exists, update if exists
    $profilesCollection->updateOne(
        ['user_id' => $userId],
        ['$set'    => $updateData],
        ['upsert'  => true]
    );

    // Fetch updated document to return
    $updatedDoc = $profilesCollection->findOne(['user_id' => $userId]);

    $profile = [
        'user_id' => $userId,
        'name'    => $user['name'],
        'email'   => $user['email'],
        'age'     => (string)($updatedDoc['age']     ?? ''),
        'dob'     => (string)($updatedDoc['dob']     ?? ''),
        'contact' => (string)($updatedDoc['contact'] ?? ''),
        'address' => (string)($updatedDoc['address'] ?? ''),
        'bio'     => (string)($updatedDoc['bio']     ?? ''),
    ];

    http_response_code(200);
    echo json_encode(['success' => true, 'profile' => $profile, 'message' => 'Profile updated successfully.']);
    exit();
}

/* ── Method not allowed ──────────────────────────────────── */
http_response_code(405);
echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
