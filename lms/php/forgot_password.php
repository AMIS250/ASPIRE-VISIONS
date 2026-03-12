<?php
session_start();
require_once 'config.php';

$action = $_GET['action'] ?? 'check';

// Check if email exists (used by JS before showing reset form)
if ($action === 'check' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = clean($_POST['email'] ?? '');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(['success'=>false,'message'=>'Valid email required.'],400);
    }
    $db = getDB();
    $stmt = $db->prepare("SELECT id FROM users WHERE email=?");
    $stmt->bind_param("s",$email);
    $stmt->execute();
    $stmt->store_result();
    $exists = $stmt->num_rows > 0;
    $stmt->close(); $db->close();
    jsonResponse(['success'=>$exists, 'message'=> $exists ? 'Email found.' : 'No account with this email.']);
}

// Reset password directly (local reset — no email token needed for XAMPP demo)
if ($action === 'reset_local' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $email    = clean($_POST['email']    ?? '');
    $password = $_POST['password']       ?? '';
    $confirm  = $_POST['confirm']        ?? '';

    if ($password !== $confirm || strlen($password) < 6) {
        jsonResponse(['success'=>false,'message'=>'Passwords do not match or too short.'],400);
    }

    $db = getDB();
    $stmt = $db->prepare("SELECT id FROM users WHERE email=?");
    $stmt->bind_param("s",$email);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if (!$user) { $db->close(); jsonResponse(['success'=>false,'message'=>'Email not found.'],404); }

    $hashed = password_hash($password, PASSWORD_BCRYPT);
    $stmt = $db->prepare("UPDATE users SET password=? WHERE id=?");
    $stmt->bind_param("si",$hashed,$user['id']);
    $stmt->execute();
    $stmt->close(); $db->close();
    jsonResponse(['success'=>true,'message'=>'Password updated!']);
}

jsonResponse(['success'=>false,'message'=>'Invalid request.'],400);
