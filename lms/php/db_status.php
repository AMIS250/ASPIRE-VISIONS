<?php
// ============================================
// ASPIRE VISIONS LMS - Database Status Check
// Visit: localhost/aspire-visions/php/db_status.php
// ============================================
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$host = 'localhost';
$user = 'root';
$pass = '';
$name = 'aspire_visions';

$conn = @new mysqli($host, $user, $pass, $name);

if ($conn->connect_error) {
    $noDbConn = @new mysqli($host, $user, $pass);
    if ($noDbConn->connect_error) {
        echo json_encode([
            'status'   => 'error',
            'step'     => 'mysql_connection',
            'message'  => 'Cannot connect to MySQL. Is XAMPP MySQL running?',
            'error'    => $conn->connect_error,
            'fix'      => 'Start MySQL in XAMPP Control Panel'
        ]);
    } else {
        echo json_encode([
            'status'   => 'error',
            'step'     => 'database_missing',
            'message'  => "MySQL is running but database '{$name}' does not exist.",
            'fix'      => "Go to phpMyAdmin → New → create database named 'aspire_visions' → Import setup_database.sql"
        ]);
        $noDbConn->close();
    }
    exit;
}

// Check tables
$tables = [];
$res = $conn->query("SHOW TABLES");
while ($row = $res->fetch_array()) $tables[] = $row[0];

// Check user count
$userCount = 0;
if (in_array('users', $tables)) {
    $r = $conn->query("SELECT COUNT(*) as c FROM users");
    $userCount = $r->fetch_assoc()['c'];
}

$conn->close();

echo json_encode([
    'status'     => 'ok',
    'message'    => 'Database connected successfully!',
    'database'   => $name,
    'tables'     => $tables,
    'table_count'=> count($tables),
    'user_count' => $userCount,
    'ready'      => count($tables) >= 5,
    'next_step'  => count($tables) < 5
        ? 'Import php/setup_database.sql in phpMyAdmin'
        : ($userCount === 0 ? 'Run setup_database.sql to seed demo accounts' : 'All good! Open index.html')
]);
