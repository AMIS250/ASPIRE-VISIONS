<?php
// ASPIRE VISIONS — Learning API
session_start();
require_once 'config.php';
if (!isset($_SESSION['user_id'])) jsonResponse(['success'=>false,'message'=>'Unauthorized'],401);

$db        = getDB();
$uid       = (int)$_SESSION['user_id'];
$utype     = $_SESSION['user_type'];
$method    = $_SERVER['REQUEST_METHOD'];
$action    = $_GET['action'] ?? 'chapters';

// Helper: get course_id for current user
function getCourseId($db, $uid, $utype) {
    if ($utype === 'trainer') {
        $r = $db->query("SELECT id FROM courses WHERE trainer_id=$uid LIMIT 1");
    } else {
        $r = $db->query("SELECT course_id as id FROM enrollments WHERE student_id=$uid LIMIT 1");
    }
    $row = $r ? $r->fetch_assoc() : null;
    return $row ? (int)$row['id'] : 0;
}

$course_id = getCourseId($db, $uid, $utype);

// GET ALL CHAPTERS
if ($method==='GET' && $action==='chapters') {
    if ($utype==='trainer') {
        $stmt = $db->prepare("SELECT c.*, (SELECT COUNT(*) FROM subchapters WHERE chapter_id=c.id) as subchapter_count FROM chapters c WHERE c.course_id=? ORDER BY c.order_num");
        $stmt->bind_param("i",$course_id);
    } else {
        $stmt = $db->prepare("SELECT c.*, (SELECT COUNT(*) FROM subchapters WHERE chapter_id=c.id) as subchapter_count, COALESCE((SELECT progress_pct FROM student_progress WHERE student_id=? AND chapter_id=c.id),0) as progress FROM chapters c WHERE c.course_id=? AND c.is_published=1 ORDER BY c.order_num");
        $stmt->bind_param("ii",$uid,$course_id);
    }
    $stmt->execute();
    $rows=[]; $res=$stmt->get_result();
    while($r=$res->fetch_assoc()) $rows[]=$r;
    $stmt->close(); $db->close();
    jsonResponse(['success'=>true,'data'=>$rows]);
}

// GET SINGLE CHAPTER + SUBCHAPTERS + QUIZ
if ($method==='GET' && $action==='chapter') {
    $cid = (int)($_GET['id']??0);
    $stmt=$db->prepare("SELECT * FROM chapters WHERE id=?");
    $stmt->bind_param("i",$cid); $stmt->execute();
    $chapter=$stmt->get_result()->fetch_assoc(); $stmt->close();
    if (!$chapter) jsonResponse(['success'=>false,'message'=>'Not found'],404);

    $stmt=$db->prepare("SELECT * FROM subchapters WHERE chapter_id=? ORDER BY order_num");
    $stmt->bind_param("i",$cid); $stmt->execute();
    $subs=[]; $res=$stmt->get_result();
    while($r=$res->fetch_assoc()) $subs[]=$r; $stmt->close();

    $stmt=$db->prepare("SELECT * FROM quiz_questions WHERE chapter_id=? ORDER BY order_num");
    $stmt->bind_param("i",$cid); $stmt->execute();
    $quiz=[]; $res=$stmt->get_result();
    while($r=$res->fetch_assoc()) $quiz[]=$r; $stmt->close();

    $db->close();
    jsonResponse(['success'=>true,'data'=>['chapter'=>$chapter,'subchapters'=>$subs,'quiz'=>$quiz]]);
}

// UPDATE PROGRESS (student)
if ($method==='POST' && $action==='progress') {
    $cid  = (int)($_POST['chapter_id']??0);
    $pct  = (int)($_POST['progress_pct']??0);
    $done = $pct>=100?1:0;
    $stmt=$db->prepare("INSERT INTO student_progress (student_id,chapter_id,progress_pct,completed) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE progress_pct=GREATEST(progress_pct,VALUES(progress_pct)),completed=VALUES(completed)");
    $stmt->bind_param("iiii",$uid,$cid,$pct,$done); $ok=$stmt->execute(); $stmt->close(); $db->close();
    jsonResponse(['success'=>$ok]);
}

// CREATE CHAPTER (trainer)
if ($method==='POST' && $action==='create_chapter' && $utype==='trainer') {
    if (!$course_id) jsonResponse(['success'=>false,'message'=>'No course found. Create a course first.'],400);
    $title = clean($_POST['title']??'');
    $desc  = clean($_POST['description']??'');
    $ord   = (int)($_POST['order_num']??1);
    $dur   = clean($_POST['estimated_duration']??'');
    if (!$title) jsonResponse(['success'=>false,'message'=>'Title required'],400);
    $stmt=$db->prepare("INSERT INTO chapters (course_id,trainer_id,title,description,order_num,estimated_duration) VALUES (?,?,?,?,?,?)");
    $stmt->bind_param("iissis",$course_id,$uid,$title,$desc,$ord,$dur);
    $ok=$stmt->execute(); $id=$stmt->insert_id; $stmt->close(); $db->close();
    jsonResponse(['success'=>$ok,'message'=>$ok?'Chapter created!':'Failed','id'=>$id]);
}

// SAVE SUBCHAPTER CONTENT (trainer)
if ($method==='POST' && $action==='save_subchapter' && $utype==='trainer') {
    $sid     = (int)($_POST['subchapter_id']??0);
    $content = $_POST['content']??'';
    if ($sid) {
        $stmt=$db->prepare("UPDATE subchapters SET content=? WHERE id=?");
        $stmt->bind_param("si",$content,$sid);
    } else {
        $cid   = (int)($_POST['chapter_id']??0);
        $title = clean($_POST['title']??'New Section');
        $ord   = (int)($_POST['order_num']??1);
        $stmt=$db->prepare("INSERT INTO subchapters (chapter_id,title,content,order_num) VALUES (?,?,?,?)");
        $stmt->bind_param("issi",$cid,$title,$content,$ord);
    }
    $ok=$stmt->execute(); $id=$stmt->insert_id; $stmt->close(); $db->close();
    jsonResponse(['success'=>$ok,'message'=>$ok?'Saved!':'Failed','id'=>$id]);
}

// ADD QUIZ QUESTION (trainer — for chapter quiz)
if ($method==='POST' && $action==='add_quiz' && $utype==='trainer') {
    $cid  = (int)($_POST['chapter_id']??0);
    $q    = clean($_POST['question_text']??'');
    $a    = clean($_POST['option_a']??''); $b=clean($_POST['option_b']??'');
    $c    = clean($_POST['option_c']??''); $d=clean($_POST['option_d']??'');
    $cor  = (int)($_POST['correct_option']??0);
    if (!$q||!$a||!$b) jsonResponse(['success'=>false,'message'=>'Question and options A, B required'],400);
    $stmt=$db->prepare("INSERT INTO quiz_questions (chapter_id,question_text,option_a,option_b,option_c,option_d,correct_option) VALUES (?,?,?,?,?,?,?)");
    $stmt->bind_param("isssssi",$cid,$q,$a,$b,$c,$d,$cor);
    $ok=$stmt->execute(); $id=$stmt->insert_id; $stmt->close(); $db->close();
    jsonResponse(['success'=>$ok,'message'=>$ok?'Question saved!':'Failed','id'=>$id]);
}

// ADD EXAM QUESTION (trainer — course-level exam)
if ($method==='POST' && $action==='add_exam_question' && $utype==='trainer') {
    if (!$course_id) jsonResponse(['success'=>false,'message'=>'No course found'],400);
    $q   = clean($_POST['question_text']??'');
    $a   = clean($_POST['option_a']??''); $b=clean($_POST['option_b']??'');
    $c   = clean($_POST['option_c']??''); $d=clean($_POST['option_d']??'');
    $cor = (int)($_POST['correct_option']??0);
    if (!$q||!$a||!$b) jsonResponse(['success'=>false,'message'=>'Question and options A, B required'],400);
    $stmt=$db->prepare("INSERT INTO exam_questions (course_id,trainer_id,question_text,option_a,option_b,option_c,option_d,correct_option) VALUES (?,?,?,?,?,?,?,?)");
    $stmt->bind_param("iisssssi",$course_id,$uid,$q,$a,$b,$c,$d,$cor);
    $ok=$stmt->execute(); $id=$stmt->insert_id; $stmt->close(); $db->close();
    jsonResponse(['success'=>$ok,'message'=>$ok?'Exam question saved!':'Failed','id'=>$id]);
}

// GET EXAM QUESTIONS (student loads for their course)
if ($method==='GET' && $action==='exam_questions') {
    if (!$course_id) jsonResponse(['success'=>true,'data'=>[]]);
    $stmt=$db->prepare("SELECT * FROM exam_questions WHERE course_id=? ORDER BY order_num");
    $stmt->bind_param("i",$course_id); $stmt->execute();
    $rows=[]; $res=$stmt->get_result();
    while($r=$res->fetch_assoc()) $rows[]=$r; $stmt->close(); $db->close();
    jsonResponse(['success'=>true,'data'=>$rows]);
}

$db->close();
jsonResponse(['success'=>false,'message'=>'Invalid request'],400);
