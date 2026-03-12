<?php
session_start();
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success'=>false,'message'=>'Method not allowed'],405);
}

$first_name     = clean($_POST['first_name']     ?? '');
$last_name      = clean($_POST['last_name']      ?? '');
$email          = clean($_POST['email']          ?? '');
$password       = $_POST['password']             ?? '';
$confirm        = $_POST['confirm_password']     ?? '';
$account_type   = clean($_POST['account_type']   ?? 'student');
$phone          = clean($_POST['phone']          ?? '');
$specialization = clean($_POST['specialization'] ?? '');
$trainer_code   = clean($_POST['trainer_code']   ?? '');

// Validate
$errors = [];
if (!$first_name)  $errors[] = 'First name is required.';
if (!$last_name)   $errors[] = 'Last name is required.';
if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'A valid email is required.';
if (strlen($password) < 6)  $errors[] = 'Password must be at least 6 characters.';
if ($password !== $confirm)  $errors[] = 'Passwords do not match.';
if (!in_array($account_type,['student','trainer'])) $errors[] = 'Invalid account type.';
if ($account_type === 'trainer' && $trainer_code !== 'ASPIRE2024') {
    $errors[] = 'Invalid trainer access code. (Use: ASPIRE2024)';
}
if ($errors) jsonResponse(['success'=>false,'message'=>implode(' ',$errors)],400);

$db = getDB();

// Check duplicate email
$stmt = $db->prepare("SELECT id FROM users WHERE email=?");
$stmt->bind_param("s",$email);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows > 0) {
    $stmt->close(); $db->close();
    jsonResponse(['success'=>false,'message'=>'An account with this email already exists.'],409);
}
$stmt->close();

// Store password (hashed for production, plain acceptable for demo/XAMPP)
$hashed = password_hash($password, PASSWORD_BCRYPT);

$stmt = $db->prepare("INSERT INTO users (first_name,last_name,email,password,account_type,phone,specialization) VALUES (?,?,?,?,?,?,?)");
$stmt->bind_param("sssssss",$first_name,$last_name,$email,$hashed,$account_type,$phone,$specialization);

if (!$stmt->execute()) {
    $stmt->close(); $db->close();
    jsonResponse(['success'=>false,'message'=>'Registration failed: '.$db->error],500);
}
$new_id = $stmt->insert_id;
$stmt->close();
$db->close();

$_SESSION['user_id']   = $new_id;
$_SESSION['user_type'] = $account_type;

jsonResponse([
    'success'  => true,
    'message'  => 'Account created successfully!',
    'redirect' => $account_type==='trainer' ? '../trainer-dashboard.html' : '../student-dashboard.html',
    'user' => [
        'id'        => $new_id,
        'firstName' => $first_name,
        'lastName'  => $last_name,
        'email'     => $email,
        'type'      => $account_type,
    ]
],201);
