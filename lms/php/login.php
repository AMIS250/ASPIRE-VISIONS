<?php
session_start();
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success'=>false,'message'=>'Method not allowed'],405);
}

$email        = clean($_POST['email'] ?? '');
$password     = $_POST['password'] ?? '';
$account_type = clean($_POST['account_type'] ?? 'student');

if (!$email || !$password) {
    jsonResponse(['success'=>false,'message'=>'Email and password are required.'],400);
}

$db = getDB();
$stmt = $db->prepare("SELECT id,first_name,last_name,email,password,account_type,is_active FROM users WHERE email=?");
$stmt->bind_param("s",$email);
$stmt->execute();
$user = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$user) {
    jsonResponse(['success'=>false,'message'=>'No account found with this email.'],401);
}
if (!$user['is_active']) {
    jsonResponse(['success'=>false,'message'=>'Account deactivated. Contact support.'],403);
}

// Accept bcrypt hash OR plaintext (for demo/dev accounts)
$valid = password_verify($password, $user['password']) 
      || $user['password'] === $password; // plaintext fallback for demo

if (!$valid) {
    jsonResponse(['success'=>false,'message'=>'Incorrect password. Please try again.'],401);
}

if ($user['account_type'] !== $account_type) {
    $correct = $user['account_type']==='trainer' ? 'Trainer' : 'Student';
    jsonResponse(['success'=>false,'message'=>"This is a {$correct} account. Select \"{$correct}\" above."],403);
}

$_SESSION['user_id']    = $user['id'];
$_SESSION['user_type']  = $user['account_type'];

jsonResponse([
    'success'  => true,
    'message'  => 'Login successful!',
    'redirect' => $user['account_type']==='trainer' ? '../trainer-dashboard.html' : '../student-dashboard.html',
    'user' => [
        'id'        => $user['id'],
        'firstName' => $user['first_name'],
        'lastName'  => $user['last_name'],
        'email'     => $user['email'],
        'type'      => $user['account_type'],
    ]
]);
$db->close();
