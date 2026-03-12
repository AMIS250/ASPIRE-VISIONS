<?php
session_start();
require_once 'config.php';
if (!isset($_SESSION['user_id'])) jsonResponse(['success'=>false,'message'=>'Unauthorized'],401);

$db     = getDB();
$uid    = (int)$_SESSION['user_id'];
$utype  = $_SESSION['user_type'];
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action']??'info';

// GET course info
if ($method==='GET' && $action==='info') {
    if ($utype==='trainer') {
        $r=$db->query("SELECT c.*,(SELECT COUNT(*) FROM enrollments WHERE course_id=c.id) as student_count FROM courses c WHERE c.trainer_id=$uid LIMIT 1");
    } else {
        $r=$db->query("SELECT c.*,(SELECT COUNT(*) FROM enrollments WHERE course_id=c.id) as student_count FROM courses c JOIN enrollments e ON e.course_id=c.id WHERE e.student_id=$uid LIMIT 1");
    }
    $row=$r?$r->fetch_assoc():null;
    $db->close();
    jsonResponse(['success'=>(bool)$row,'data'=>$row,'enrolled'=>(bool)$row]);
}

// ENROLL student
if ($method==='POST' && $action==='enroll' && $utype==='student') {
    $code=strtoupper(trim(clean($_POST['code']??'')));
    $r=$db->query("SELECT id,title FROM courses WHERE code='$code' AND is_active=1");
    $course=$r?$r->fetch_assoc():null;
    if (!$course) { $db->close(); jsonResponse(['success'=>false,'message'=>'Invalid course code. Ask your trainer.'],404); }
    $cid=(int)$course['id'];
    $stmt=$db->prepare("INSERT IGNORE INTO enrollments (student_id,course_id) VALUES (?,?)");
    $stmt->bind_param("ii",$uid,$cid); $ok=$stmt->execute(); $stmt->close();
    $db->close();
    jsonResponse(['success'=>$ok,'message'=>$ok?"Enrolled in: {$course['title']}!":'Already enrolled or error.','course'=>$course]);
}

// TRAINER: create course
if ($method==='POST' && $action==='create' && $utype==='trainer') {
    $title=clean($_POST['title']??''); $desc=clean($_POST['description']??'');
    $code=strtoupper(trim(clean($_POST['code']??'')));
    if (!$title||!$code) { $db->close(); jsonResponse(['success'=>false,'message'=>'Title and code required'],400); }
    $stmt=$db->prepare("INSERT INTO courses (trainer_id,title,description,code) VALUES (?,?,?,?)");
    $stmt->bind_param("isss",$uid,$title,$desc,$code);
    $ok=$stmt->execute(); $id=$stmt->insert_id; $stmt->close(); $db->close();
    jsonResponse(['success'=>$ok,'message'=>$ok?'Course created!':'Code already taken — try another.','id'=>$id]);
}

// TRAINER: get enrolled students
if ($method==='GET' && $action==='students' && $utype==='trainer') {
    $r=$db->query("SELECT id FROM courses WHERE trainer_id=$uid LIMIT 1");
    $crow=$r?$r->fetch_assoc():null; $cid=$crow?(int)$crow['id']:0;
    if (!$cid) { $db->close(); jsonResponse(['success'=>true,'data',[]]); }
    $stmt=$db->prepare("
        SELECT u.id,u.first_name,u.last_name,u.email,e.enrolled_at,
               ROUND(COALESCE(AVG(p.progress_pct),0)) as avg_progress,
               (SELECT score FROM exam_results WHERE student_id=u.id AND course_id=? ORDER BY taken_at DESC LIMIT 1) as last_score
        FROM users u
        JOIN enrollments e ON e.student_id=u.id
        LEFT JOIN student_progress p ON p.student_id=u.id
        WHERE e.course_id=?
        GROUP BY u.id ORDER BY u.first_name
    ");
    $stmt->bind_param("ii",$cid,$cid); $stmt->execute();
    $rows=[]; $res=$stmt->get_result();
    while($r=$res->fetch_assoc()) $rows[]=$r;
    $stmt->close(); $db->close();
    jsonResponse(['success'=>true,'data'=>$rows]);
}

$db->close();
jsonResponse(['success'=>false,'message'=>'Invalid request'],400);
