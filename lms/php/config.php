<?php
// ============================================
// ASPIRE VISIONS LMS - Database Config
// ============================================
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');           // XAMPP default = blank
define('DB_NAME', 'aspire_visions');

function getDB() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        http_response_code(500);
        header('Content-Type: application/json');
        die(json_encode([
            'success' => false,
            'message' => 'DB connection failed. Did you import setup_database.sql in phpMyAdmin?',
            'error'   => $conn->connect_error
        ]));
    }
    $conn->set_charset("utf8mb4");
    return $conn;
}

function jsonResponse($data, $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    echo json_encode($data);
    exit;
}

function clean($str) {
    return htmlspecialchars(strip_tags(trim($str ?? '')));
}

// CORS for local development
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
