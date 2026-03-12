/* ============================================
   ASPIRE VISIONS — API Client v6
   All calls go through here to PHP/MySQL
============================================ */
const API = {
  async _call(url, method='GET', data=null) {
    if (!AV_DB.isServer()) return {success:false, offline:true};
    try {
      const opts = {method};
      if (method==='POST' && data) {
        opts.body = data instanceof FormData ? data : (() => {
          const f=new FormData();
          Object.entries(data).forEach(([k,v]) => f.append(k, v??''));
          return f;
        })();
      }
      const r = await fetch(url, opts);
      if (!r.ok && r.status === 401) { AV_DB.clearSession(); window.location.href='index.html'; return {success:false}; }
      return await r.json();
    } catch(e) { console.warn('API error:', url, e.message); return {success:false, message:e.message}; }
  },

  // ── COURSES & ENROLLMENT ──────────────────────────
  getCourseInfo()      { return this._call('php/courses.php?action=info'); },
  enrollStudent(code)  { return this._call('php/courses.php?action=enroll','POST',{code}); },
  createCourse(d)      { return this._call('php/courses.php?action=create','POST',d); },
  getStudents()        { return this._call('php/courses.php?action=students'); },

  // ── ASSIGNMENTS ───────────────────────────────────
  getAssignments()     { return this._call('php/assignments.php?action=list'); },
  getTrainerAssignments(){ return this._call('php/assignments.php?action=trainer_list'); },
  createAssignment(d)  { return this._call('php/assignments.php?action=create','POST',d); },
  getSubmissions(aid)  { return this._call(`php/assignments.php?action=submissions&assignment_id=${aid}`); },
  submitAssignment(fd) { return this._call('php/assignments.php?action=submit','POST',fd); },
  gradeSubmission(d)   { return this._call('php/assignments.php?action=grade','POST',d); },

  // ── MEETINGS ──────────────────────────────────────
  getMeetings()        { return this._call('php/meetings.php?action=list'); },
  createMeeting(d)     { return this._call('php/meetings.php?action=create','POST',d); },
  deleteMeeting(id)    { return this._call('php/meetings.php?action=delete','POST',{id}); },

  // ── LEARNING ──────────────────────────────────────
  getChapters()           { return this._call('php/learning.php?action=chapters'); },
  getChapter(id)          { return this._call(`php/learning.php?action=chapter&id=${id}`); },
  saveChapter(d)          { return this._call('php/learning.php?action=create_chapter','POST',d); },
  saveSubchapter(d)       { return this._call('php/learning.php?action=save_subchapter','POST',d); },
  addQuizQuestion(d)      { return this._call('php/learning.php?action=add_quiz','POST',d); },
  addExamQuestion(d)      { return this._call('php/learning.php?action=add_exam_question','POST',d); },
  getExamQuestions()      { return this._call('php/learning.php?action=exam_questions'); },
  updateProgress(d)       { return this._call('php/learning.php?action=progress','POST',d); },

  // ── EXAM RESULTS ──────────────────────────────────
  saveExamResult(d)    { return this._call('php/exam_results.php?action=save','POST',d); },
  getExamResults()     { return this._call('php/exam_results.php?action=all'); },
  getMyExamResults()   { return this._call('php/exam_results.php?action=mine'); },
};
