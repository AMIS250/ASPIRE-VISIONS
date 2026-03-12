<?php
session_start();
require_once 'config.php';
if (!isset($_SESSION['user_id'])) jsonResponse(['success'=>false,'message'=>'Unauthorized'],401);

$db     = getDB();
$uid    = (int)$_SESSION['user_id'];
$utype  = $_SESSION['user_type'];
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action']??'save';

function getCourseId($db,$uid,$utype){
    if($utype==='trainer') $r=$db->query("SELECT id FROM courses WHERE trainer_id=$uid LIMIT 1");
    else $r=$db->query("SELECT course_id as id FROM enrollments WHERE student_id=$uid LIMIT 1");
    $row=$r?$r->fetch_assoc():null;
    return $row?(int)$row['id']:0;
}
$course_id = getCourseId($db,$uid,$utype);

if ($method==='POST' && $action==='save') {
    if (!$course_id) { $db->close(); jsonResponse(['success'=>false,'message'=>'Not enrolled in any course'],400); }
    $score=(int)($_POST['score']??0); $corr=(int)($_POST['correct_answers']??0);
    $total=(int)($_POST['total_questions']??10); $time=(int)($_POST['time_taken']??0);
    $grade=$score>=90?'A':($score>=80?'B':($score>=70?'C':($score>=60?'D':'F')));
    $stmt=$db->prepare("INSERT INTO exam_results (student_id,course_id,score,correct_answers,total_questions,grade,time_taken) VALUES (?,?,?,?,?,?,?)");
    $stmt->bind_param("iiiiisi",$uid,$course_id,$score,$corr,$total,$grade,$time);
    $ok=$stmt->execute(); $stmt->close(); $db->close();
    jsonResponse(['success'=>$ok,'grade'=>$grade]);
}

if ($method==='GET' && $action==='all' && $utype==='trainer') {
    if (!$course_id) { $db->close(); jsonResponse(['success'=>true,'data':[]]); }
    $stmt=$db->prepare("SELECT r.*,u.first_name,u.last_name,u.email FROM exam_results r JOIN users u ON u.id=r.student_id WHERE r.course_id=? ORDER BY r.taken_at DESC");
    $stmt->bind_param("i",$course_id); $stmt->execute();
    $rows=[]; $res=$stmt->get_result();
    while($r=$res->fetch_assoc()) $rows[]=$r;
    $stmt->close(); $db->close();
    jsonResponse(['success'=>true,'data'=>$rows]);
}

if ($method==='GET' && $action==='mine') {
    $stmt=$db->prepare("SELECT * FROM exam_results WHERE student_id=? ORDER BY taken_at DESC LIMIT 10");
    $stmt->bind_param("i",$uid); $stmt->execute();
    $rows=[]; $res=$stmt->get_result();
    while($r=$res->fetch_assoc()) $rows[]=$r;
    $stmt->close(); $db->close();
    jsonResponse(['success'=>true,'data'=>$rows]);
}

$db->close();
jsonResponse(['success'=>false,'message'=>'Invalid request'],400);
