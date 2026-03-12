<?php
session_start();
require_once 'config.php';
if (!isset($_SESSION['user_id'])) jsonResponse(['success'=>false,'message'=>'Unauthorized'],401);

$db     = getDB();
$uid    = (int)$_SESSION['user_id'];
$utype  = $_SESSION['user_type'];
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action']??'list';

function getCourseId($db,$uid,$utype){
    if($utype==='trainer') $r=$db->query("SELECT id FROM courses WHERE trainer_id=$uid LIMIT 1");
    else $r=$db->query("SELECT course_id as id FROM enrollments WHERE student_id=$uid LIMIT 1");
    $row=$r?$r->fetch_assoc():null;
    return $row?(int)$row['id']:0;
}
$course_id = getCourseId($db,$uid,$utype);

if ($method==='GET' && $action==='list') {
    if (!$course_id) { $db->close(); jsonResponse(['success'=>true,'data':[]]); }
    $stmt=$db->prepare("SELECT m.*,u.first_name,u.last_name FROM live_meetings m JOIN users u ON u.id=m.trainer_id WHERE m.course_id=? ORDER BY m.meeting_date DESC,m.meeting_time DESC");
    $stmt->bind_param("i",$course_id); $stmt->execute();
    $rows=[]; $res=$stmt->get_result();
    while($r=$res->fetch_assoc()){
        $dt=strtotime($r['meeting_date'].' '.$r['meeting_time']); $diff=$dt-time();
        $r['status']=$r['type']==='past_recording'?'past':($diff>0&&$diff<=3600?'live':($diff>0?'upcoming':'past'));
        $rows[]=$r;
    }
    $stmt->close(); $db->close();
    jsonResponse(['success'=>true,'data'=>$rows]);
}

if ($method==='POST' && $action==='create' && $utype==='trainer') {
    if (!$course_id) { $db->close(); jsonResponse(['success'=>false,'message'=>'No course found'],400); }
    $title=clean($_POST['title']??''); $desc=clean($_POST['description']??'');
    $link=clean($_POST['meeting_link']??''); $date=clean($_POST['meeting_date']??'');
    $time=clean($_POST['meeting_time']??''); $type=clean($_POST['type']??'upcoming');
    $rec=clean($_POST['recording_url']??'');
    if (!$title||!$link) { $db->close(); jsonResponse(['success'=>false,'message'=>'Title and link required'],400); }
    $stmt=$db->prepare("INSERT INTO live_meetings (course_id,trainer_id,title,description,meeting_link,meeting_date,meeting_time,type,recording_url) VALUES (?,?,?,?,?,?,?,?,?)");
    $stmt->bind_param("iisssssss",$course_id,$uid,$title,$desc,$link,$date,$time,$type,$rec);
    $ok=$stmt->execute(); $id=$stmt->insert_id; $stmt->close();
    if ($ok) {
        $students=$db->query("SELECT student_id FROM enrollments WHERE course_id=$course_id");
        $ns=$db->prepare("INSERT INTO notifications (user_id,type,title,message) VALUES (?,?,?,?)");
        while($s=$students->fetch_assoc()){
            $ns->bind_param("isss",$s['student_id'],'meeting',"New Meeting: $title","Date: $date at $time");
            $ns->execute();
        }
        $ns->close();
    }
    $db->close();
    jsonResponse(['success'=>$ok,'message'=>$ok?'Meeting posted! Students notified.':'Failed','id'=>$id]);
}

if ($method==='POST' && $action==='delete' && $utype==='trainer') {
    $id=(int)($_POST['id']??0);
    $db->query("DELETE FROM live_meetings WHERE id=$id AND trainer_id=$uid");
    $db->close(); jsonResponse(['success'=>true]);
}

$db->close();
jsonResponse(['success'=>false,'message'=>'Invalid request'],400);
