<?php
// ASPIRE VISIONS — Assignments API
session_start();
require_once 'config.php';
if (!isset($_SESSION['user_id'])) jsonResponse(['success'=>false,'message'=>'Unauthorized'],401);

$db     = getDB();
$uid    = (int)$_SESSION['user_id'];
$utype  = $_SESSION['user_type'];
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action']??'list';

function getCourseId($db,$uid,$utype){
    if($utype==='trainer'){$r=$db->query("SELECT id FROM courses WHERE trainer_id=$uid LIMIT 1");}
    else{$r=$db->query("SELECT course_id as id FROM enrollments WHERE student_id=$uid LIMIT 1");}
    $row=$r?$r->fetch_assoc():null; return $row?(int)$row['id']:0;
}
$course_id = getCourseId($db,$uid,$utype);

// STUDENT: list assignments for their course
if ($method==='GET' && $action==='list' && $utype==='student') {
    if (!$course_id) jsonResponse(['success'=>true,'data'=>[]]);
    $stmt=$db->prepare("
        SELECT a.*, u.first_name, u.last_name,
               s.id as submission_id, s.status, s.grade, s.score, s.trainer_comment, s.submitted_at
        FROM assignments a
        JOIN users u ON a.trainer_id=u.id
        LEFT JOIN assignment_submissions s ON s.assignment_id=a.id AND s.student_id=?
        WHERE a.course_id=? AND a.is_active=1
        ORDER BY a.due_date ASC
    ");
    $stmt->bind_param("ii",$uid,$course_id); $stmt->execute();
    $rows=[]; $res=$stmt->get_result();
    while($r=$res->fetch_assoc()) $rows[]=$r;
    $stmt->close(); $db->close();
    jsonResponse(['success'=>true,'data'=>$rows]);
}

// TRAINER: list all assignments with submission counts
if ($method==='GET' && ($action==='list'||$action==='trainer_list') && $utype==='trainer') {
    if (!$course_id) jsonResponse(['success'=>true,'data'=>[]]);
    $stmt=$db->prepare("
        SELECT a.*,
          COUNT(s.id) as submission_count,
          SUM(CASE WHEN s.status='submitted' THEN 1 ELSE 0 END) as pending_count,
          SUM(CASE WHEN s.status='graded'    THEN 1 ELSE 0 END) as graded_count
        FROM assignments a
        LEFT JOIN assignment_submissions s ON s.assignment_id=a.id
        WHERE a.course_id=?
        GROUP BY a.id ORDER BY a.created_at DESC
    ");
    $stmt->bind_param("i",$course_id); $stmt->execute();
    $rows=[]; $res=$stmt->get_result();
    while($r=$res->fetch_assoc()) $rows[]=$r;
    $stmt->close(); $db->close();
    jsonResponse(['success'=>true,'data'=>$rows]);
}

// TRAINER: create assignment → visible to all enrolled students
if ($method==='POST' && $action==='create' && $utype==='trainer') {
    if (!$course_id) jsonResponse(['success'=>false,'message'=>'No course found'],400);
    $title = clean($_POST['title']??'');
    $desc  = clean($_POST['description']??'');
    $due   = clean($_POST['due_date']??'');
    $max   = (int)($_POST['max_score']??100);
    $pri   = clean($_POST['priority']??'medium');
    if (!$title||!$desc) jsonResponse(['success'=>false,'message'=>'Title and description required'],400);
    $stmt=$db->prepare("INSERT INTO assignments (course_id,trainer_id,title,description,due_date,max_score,priority) VALUES (?,?,?,?,?,?,?)");
    $stmt->bind_param("iisssii",$course_id,$uid,$title,$desc,$due,$max,$pri);
    $ok=$stmt->execute(); $id=$stmt->insert_id; $stmt->close();
    if ($ok) {
        // Notify all enrolled students
        $students=$db->query("SELECT student_id FROM enrollments WHERE course_id=$course_id");
        $ns=$db->prepare("INSERT INTO notifications (user_id,type,title,message) VALUES (?,?,?,?)");
        while($s=$students->fetch_assoc()){
            $ns->bind_param("isss",$s['student_id'],'assignment',"New Assignment: $title","Due: $due. Check your Assignments tab.");
            $ns->execute();
        }
        $ns->close();
    }
    $db->close();
    jsonResponse(['success'=>$ok,'message'=>$ok?'Assignment posted to all enrolled students!':'Failed: '.$db->error,'id'=>$id]);
}

// STUDENT: submit assignment
if ($method==='POST' && $action==='submit' && $utype==='student') {
    $aid   = (int)($_POST['assignment_id']??0);
    $notes = clean($_POST['notes']??'');
    $furl  = '';
    if (isset($_FILES['file'])&&$_FILES['file']['error']===0){
        $dir='../uploads/submissions/'; if(!is_dir($dir)) mkdir($dir,0755,true);
        $fname=uniqid().'_'.basename($_FILES['file']['name']);
        if(move_uploaded_file($_FILES['file']['tmp_name'],$dir.$fname)) $furl='uploads/submissions/'.$fname;
    }
    $stmt=$db->prepare("INSERT INTO assignment_submissions (assignment_id,student_id,file_url,notes) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE file_url=VALUES(file_url),notes=VALUES(notes),status='submitted',submitted_at=NOW()");
    $stmt->bind_param("iiss",$aid,$uid,$furl,$notes);
    $ok=$stmt->execute(); $stmt->close();
    if ($ok) {
        // Notify trainer
        $arow=$db->query("SELECT trainer_id,title FROM assignments WHERE id=$aid")->fetch_assoc();
        $urow=$db->query("SELECT first_name,last_name FROM users WHERE id=$uid")->fetch_assoc();
        $sname=($urow['first_name']??'').' '.($urow['last_name']??'');
        $ns=$db->prepare("INSERT INTO notifications (user_id,type,title,message) VALUES (?,?,?,?)");
        $ns->bind_param("isss",$arow['trainer_id'],'assignment',"New Submission: {$arow['title']}","Submitted by: $sname");
        $ns->execute(); $ns->close();
    }
    $db->close();
    jsonResponse(['success'=>$ok,'message'=>$ok?'Assignment submitted!':'Failed']);
}

// TRAINER: get submissions for one assignment
if ($method==='GET' && $action==='submissions' && $utype==='trainer') {
    $aid=(int)($_GET['assignment_id']??0);
    $stmt=$db->prepare("SELECT s.*,u.first_name,u.last_name,u.email FROM assignment_submissions s JOIN users u ON u.id=s.student_id WHERE s.assignment_id=? ORDER BY s.submitted_at DESC");
    $stmt->bind_param("i",$aid); $stmt->execute();
    $rows=[]; $res=$stmt->get_result();
    while($r=$res->fetch_assoc()) $rows[]=$r;
    $stmt->close(); $db->close();
    jsonResponse(['success'=>true,'data'=>$rows]);
}

// TRAINER: grade a submission
if ($method==='POST' && $action==='grade' && $utype==='trainer') {
    $sid     = (int)($_POST['submission_id']??0);
    $grade   = clean($_POST['grade']??'');
    $score   = (int)($_POST['score']??0);
    $comment = clean($_POST['comment']??'');
    $stmt=$db->prepare("UPDATE assignment_submissions SET grade=?,score=?,trainer_comment=?,status='graded',graded_at=NOW() WHERE id=?");
    $stmt->bind_param("sisi",$grade,$score,$comment,$sid); $ok=$stmt->execute(); $stmt->close();
    if ($ok) {
        $srow=$db->query("SELECT s.student_id,a.title FROM assignment_submissions s JOIN assignments a ON a.id=s.assignment_id WHERE s.id=$sid")->fetch_assoc();
        if ($srow) {
            $ns=$db->prepare("INSERT INTO notifications (user_id,type,title,message) VALUES (?,?,?,?)");
            $ns->bind_param("isss",$srow['student_id'],'grade',"Assignment Graded: {$srow['title']}","Score: $score/100 · Grade: $grade");
            $ns->execute(); $ns->close();
        }
    }
    $db->close();
    jsonResponse(['success'=>$ok,'message'=>$ok?'Grade saved! Student notified.':'Failed']);
}

$db->close();
jsonResponse(['success'=>false,'message'=>'Invalid request'],400);
