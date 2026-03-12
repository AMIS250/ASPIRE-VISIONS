/* ============================================
   ASPIRE VISIONS LMS - Main JavaScript
   ============================================ */

// ---- Loader ----
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader-overlay');
    if (loader) loader.classList.add('hidden');
  }, 2800);
});

// ---- Sidebar Navigation ----
function initSidebar() {
  const navItems = document.querySelectorAll('.nav-item[data-page]');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      const page = item.getAttribute('data-page');
      navigateTo(page);
      if (window.innerWidth <= 900) closeSidebar();
    });
  });

  // Create overlay
  let overlay = document.getElementById('sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'sidebar-overlay';
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', closeSidebar);
  }

  // Hamburger button
  const toggleBtn = document.getElementById('sidebar-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const sidebar = document.getElementById('main-sidebar');
      sidebar && sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
    });
  }
}

function openSidebar() {
  document.getElementById('main-sidebar')?.classList.add('open');
  document.getElementById('sidebar-overlay')?.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  document.getElementById('main-sidebar')?.classList.remove('open');
  document.getElementById('sidebar-overlay')?.classList.remove('active');
  document.body.style.overflow = '';
}

// ---- Page Navigation ----
function navigateTo(page) {
  document.querySelectorAll('.page-section').forEach(sec => sec.classList.add('hidden'));
  const target = document.getElementById('page-' + page);
  if (target) target.classList.remove('hidden');
  const topBarTitle = document.getElementById('topbar-title');
  const topBarSub = document.getElementById('topbar-sub');
  const titles = {
    dashboard: ['Dashboard', 'Welcome back!'],
    learning: ['Learning', 'Chapters & Lessons'],
    exam: ['Exam Simulation', 'Test your knowledge'],
    group: ['Group Work', 'Collaborate with peers'],
    meetings: ['Live Meetings', 'Join & view sessions'],
    assignments: ['Assignments', 'Tasks & submissions'],
    books: ['Books Library', 'Resources & reading'],
    profile: ['My Profile', 'Account settings'],
    // trainer pages
    'trainer-dashboard': ['Trainer Dashboard', 'Overview & analytics'],
    'trainer-learning': ['Learning Manager', 'Manage chapters & content'],
    'trainer-exams': ['Exam Manager', 'Create & grade exams'],
    'trainer-meetings': ['Meetings Manager', 'Schedule & manage sessions'],
    'trainer-group': ['Group Work Manager', 'Assign & monitor groups'],
    'trainer-assignments': ['Assignment Manager', 'Upload & grade assignments'],
    'trainer-students': ['Students', 'Manage enrolled students'],
  };
  if (topBarTitle && titles[page]) {
    topBarTitle.textContent = titles[page][0];
    topBarSub.textContent = titles[page][1];
  }
}

// ---- Account Type Toggle (Auth) ----
function initAuthToggle() {
  const toggleBtns = document.querySelectorAll('.account-toggle button');
  const trainerFields = document.getElementById('trainer-fields');
  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      toggleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (trainerFields) {
        trainerFields.classList.toggle('hidden', btn.dataset.type !== 'trainer');
      }
    });
  });
}

// ---- Password Toggle ----
function initPasswordToggles() {
  document.querySelectorAll('.toggle-password').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.closest('.input-wrap').querySelector('input');
      const isText = input.type === 'text';
      input.type = isText ? 'password' : 'text';
      btn.textContent = isText ? '👁' : '🙈';
    });
  });
}

// ---- Tabs ----
function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('[data-tabs]') || btn.closest('.tabs').parentElement;
      group.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      group.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      const target = group.querySelector('#' + btn.dataset.tab);
      if (target) target.classList.add('active');
    });
  });
}

// ---- Module Cards ----
function initModuleCards() {
  document.querySelectorAll('.module-card[data-nav]').forEach(card => {
    card.addEventListener('click', () => {
      const page = card.getAttribute('data-nav');
      navigateTo(page);
      document.querySelectorAll('.nav-item').forEach(n => {
        n.classList.toggle('active', n.getAttribute('data-page') === page);
      });
    });
  });
}

// ---- Exam Simulation ----
const examData = [
  {
    q: "What is the primary purpose of a Learning Management System (LMS)?",
    options: ["To replace teachers entirely", "To organize, deliver, and track educational content and learner progress", "To create social media profiles for students", "To manage school finances"],
    correct: 1
  },
  {
    q: "Which of the following best describes 'blended learning'?",
    options: ["Learning only through books", "A combination of online and face-to-face instruction", "Exclusively online instruction with no physical classes", "Learning with multiple teachers simultaneously"],
    correct: 1
  },
  {
    q: "What does the term 'asynchronous learning' mean?",
    options: ["Learning that happens in real-time with a teacher", "Learning that is synchronized across all devices", "Learning that can occur at different times, not live", "Learning only through synchronized video streams"],
    correct: 2
  },
  {
    q: "Which assessment type is best for measuring higher-order thinking skills?",
    options: ["True/False questions", "Fill-in-the-blank tests", "Multiple choice with a single correct answer", "Case study analysis and open-ended questions"],
    correct: 3
  },
  {
    q: "What is 'formative assessment'?",
    options: ["A final exam at the end of a course", "An assessment given before instruction begins", "Ongoing assessment used to monitor student learning during a course", "A standardized national exam"],
    correct: 2
  },
  {
    q: "Which element is most important for effective online collaboration?",
    options: ["High-quality microphones for all students", "Clear communication guidelines and shared goals", "The use of expensive software tools", "In-person meetings every week"],
    correct: 1
  },
  {
    q: "What does SCORM stand for in e-learning?",
    options: ["Standard Content Object Reference Model", "Sharable Content Object Reference Model", "Student Course Online Reference Module", "Shared Curriculum Online Resource Management"],
    correct: 1
  },
  {
    q: "Which of the following is a key benefit of self-paced learning?",
    options: ["Students are forced to learn at the same speed", "Less material is covered overall", "Learners can progress according to their individual pace and schedule", "It eliminates the need for assessments"],
    correct: 2
  },
  {
    q: "What is a 'rubric' in educational assessment?",
    options: ["A type of exam question", "A scoring guide that describes performance criteria", "A student report card", "A teacher's lesson plan template"],
    correct: 1
  },
  {
    q: "Which pedagogy emphasizes learning by doing and real-world application?",
    options: ["Rote memorization", "Experiential learning", "Lecture-based instruction", "Standardized testing"],
    correct: 1
  }
];

let currentQuestion = 0;
let userAnswers = {};
let examStarted = false;
let examTimer = null;
let timeLeft = 600; // 10 minutes

function initExam() {
  currentQuestion = 0;
  userAnswers = {};
  timeLeft = 600;
  renderQuestion();
  startTimer();
  document.getElementById('exam-results')?.classList.add('hidden');
  document.getElementById('exam-questions')?.classList.remove('hidden');
}

function renderQuestion() {
  const q = examData[currentQuestion];
  const total = examData.length;

  document.getElementById('exam-q-num').textContent = `Question ${currentQuestion + 1} of ${total}`;
  document.getElementById('exam-question-text').textContent = q.q;
  document.getElementById('exam-progress-fill').style.width = `${((currentQuestion + 1) / total) * 100}%`;
  document.getElementById('exam-counter').textContent = `${currentQuestion + 1} / ${total}`;

  const optionsContainer = document.getElementById('exam-options');
  optionsContainer.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D'];

  q.options.forEach((opt, i) => {
    const div = document.createElement('div');
    div.className = 'exam-option';
    if (userAnswers[currentQuestion] === i) div.classList.add('selected');
    div.innerHTML = `
      <div class="exam-option-letter">${letters[i]}</div>
      <span>${opt}</span>
    `;
    div.addEventListener('click', () => selectAnswer(i));
    optionsContainer.appendChild(div);
  });

  document.getElementById('btn-prev-q').disabled = currentQuestion === 0;
  document.getElementById('btn-prev-q').style.opacity = currentQuestion === 0 ? '0.4' : '1';

  const nextBtn = document.getElementById('btn-next-q');
  if (currentQuestion === total - 1) {
    nextBtn.textContent = '📋 Submit Exam';
    nextBtn.className = 'btn-exam-nav btn-exam-submit';
    nextBtn.onclick = submitExam;
  } else {
    nextBtn.textContent = 'Next ›';
    nextBtn.className = 'btn-exam-nav btn-exam-next';
    nextBtn.onclick = nextQuestion;
  }
}

function selectAnswer(index) {
  userAnswers[currentQuestion] = index;
  renderQuestion();
}

function nextQuestion() {
  if (currentQuestion < examData.length - 1) {
    currentQuestion++;
    renderQuestion();
  }
}

function prevQuestion() {
  if (currentQuestion > 0) {
    currentQuestion--;
    renderQuestion();
  }
}

function startTimer() {
  if (examTimer) clearInterval(examTimer);
  examTimer = setInterval(() => {
    timeLeft--;
    const mins = Math.floor(timeLeft / 60).toString().padStart(2, '0');
    const secs = (timeLeft % 60).toString().padStart(2, '0');
    const el = document.getElementById('exam-timer');
    if (el) el.textContent = `⏱ ${mins}:${secs}`;
    if (timeLeft <= 0) { clearInterval(examTimer); submitExam(); }
  }, 1000);
}

function submitExam() {
  clearInterval(examTimer);
  let correct = 0;
  examData.forEach((q, i) => {
    if (userAnswers[i] === q.correct) correct++;
  });
  const score = Math.round((correct / examData.length) * 100);
  showResults(correct, examData.length, score);
}

function showResults(correct, total, score) {
  document.getElementById('exam-questions')?.classList.add('hidden');
  const resultsEl = document.getElementById('exam-results');
  if (!resultsEl) return;
  resultsEl.classList.remove('hidden');

  const wrong = total - correct;
  document.getElementById('res-score-pct').textContent = score + '%';
  document.getElementById('res-correct').textContent = correct;
  document.getElementById('res-wrong').textContent = wrong;
  document.getElementById('res-total').textContent = total;
  document.getElementById('res-grade').textContent = score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F';

  const scoreCircle = document.querySelector('.results-score-circle');
  if (scoreCircle) scoreCircle.style.setProperty('--score-pct', `${score * 3.6}deg`);

  const msg = score >= 80 ? '🏆 Excellent Work!' : score >= 60 ? '👍 Good Effort!' : '📚 Keep Studying!';
  document.getElementById('res-title').textContent = msg;
}

function printResults() {
  const score = document.getElementById('res-score-pct').textContent;
  const correct = document.getElementById('res-correct').textContent;
  const total = document.getElementById('res-total').textContent;
  const grade = document.getElementById('res-grade').textContent;
  const studentName = document.getElementById('student-name-display')?.textContent || 'Student';
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Exam Results - ASPIRE VISIONS</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=DM+Sans:wght@400;500;600&display=swap');
        body { font-family: 'DM Sans', sans-serif; margin: 0; padding: 40px; color: #0A1628; background: white; }
        .header { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; padding-bottom: 24px; border-bottom: 3px solid #C9A84C; }
        .logo-icon { width: 56px; height: 56px; background: linear-gradient(135deg, #C9A84C, #E8C96A); border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 28px; }
        .logo-text h1 { font-family: 'Playfair Display', serif; font-size: 1.6rem; color: #0A1628; margin: 0; }
        .logo-text p { color: #C9A84C; font-size: 0.7rem; letter-spacing: 3px; text-transform: uppercase; margin: 2px 0 0; }
        .cert-title { font-family: 'Playfair Display', serif; font-size: 1.8rem; color: #0A1628; text-align: center; margin: 32px 0 8px; }
        .cert-sub { text-align: center; color: #8B92A5; margin-bottom: 40px; }
        .student-name { font-family: 'Playfair Display', serif; font-size: 2.4rem; color: #C9A84C; text-align: center; border-bottom: 2px solid #C9A84C; display: inline-block; padding: 0 40px 8px; margin: 0 auto 32px; display: block; width: fit-content; }
        .results-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin: 32px 0; }
        .result-item { text-align: center; background: #F8F9FC; border-radius: 12px; padding: 20px; }
        .result-val { font-size: 2rem; font-weight: 700; color: #0A1628; }
        .result-lbl { font-size: 0.75rem; color: #8B92A5; margin-top: 4px; }
        .result-item.score .result-val { color: #C9A84C; }
        .result-item.grade .result-val { color: #27AE60; }
        .footer { margin-top: 48px; padding-top: 24px; border-top: 1px solid #EEF0F5; display: flex; justify-content: space-between; font-size: 0.8rem; color: #8B92A5; }
        .seal { text-align: center; margin-top: 32px; }
        .seal-circle { width: 100px; height: 100px; border-radius: 50%; border: 4px solid #C9A84C; margin: 0 auto; display: flex; align-items: center; justify-content: center; flex-direction: column; }
        .seal-circle span { font-family: 'Playfair Display', serif; font-size: 1.4rem; color: #C9A84C; font-weight: 700; }
        .seal-circle small { font-size: 0.55rem; color: #C9A84C; letter-spacing: 1px; text-transform: uppercase; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo-icon">🎓</div>
        <div class="logo-text">
          <h1>ASPIRE VISIONS</h1>
          <p>Learning Management System</p>
        </div>
      </div>
      <div class="cert-title">Official Examination Results</div>
      <div class="cert-sub">This document certifies the completion of the examination</div>
      <div class="student-name">${studentName}</div>
      <div class="results-grid">
        <div class="result-item score">
          <div class="result-val">${score}</div>
          <div class="result-lbl">Score</div>
        </div>
        <div class="result-item">
          <div class="result-val">${correct}</div>
          <div class="result-lbl">Correct Answers</div>
        </div>
        <div class="result-item">
          <div class="result-val">${total}</div>
          <div class="result-lbl">Total Questions</div>
        </div>
        <div class="result-item grade">
          <div class="result-val">${grade}</div>
          <div class="result-lbl">Final Grade</div>
        </div>
      </div>
      <div class="seal">
        <div class="seal-circle">
          <span>${grade}</span>
          <small>Grade</small>
        </div>
      </div>
      <div class="footer">
        <span>📅 Date: ${date}</span>
        <span>🏫 ASPIRE VISIONS LMS</span>
        <span>✅ Official Record</span>
      </div>
    </body>
    </html>
  `);
  printWindow.document.close();
  setTimeout(() => printWindow.print(), 500);
}

// ---- Chatbot ----
const chatbotKnowledge = {
  "learning": "The Learning section contains all course chapters. Click on any chapter to view its content, sub-chapters, notes, and trainer videos. After each chapter, you'll find a quiz to test your understanding.",
  "exam": "The Exam Simulation lets you practice with timed multiple-choice questions. After completing the exam, you'll see your full results and can print them as a PDF certificate.",
  "group": "The Group Work section allows you to collaborate with fellow students on projects in a virtual room with a shared whiteboard and real-time chat. You can submit your group projects through this section.",
  "assignment": "In the Assignments section, you'll find tasks uploaded by your trainer. You can view assignment details, submit your work, and see your grades and trainer feedback.",
  "meetings": "The Live Meetings section shows upcoming meetings, past session recordings, and any missed meeting notifications. Click 'Join' to enter a live session.",
  "books": "The Books Library provides access to course materials, reference books, and learning resources assigned by your trainer.",
  "grade": "Grades for assignments are found in the Assignments section. Exam grades appear after completing each exam simulation. Your trainer will comment on your submissions.",
  "password": "To reset your password, click 'Forgot Password' on the login page. A reset link will be sent to your registered email address.",
  "profile": "You can update your profile information, change your password, and customize notification preferences in the Profile section.",
  "default": "I'm the ASPIRE VISIONS AI Assistant! I can help you with questions about the Learning Portal, Exams, Group Work, Assignments, Live Meetings, Books, and Account settings. What would you like to know?"
};

function initChatbot() {
  const btn = document.getElementById('chatbot-toggle');
  const panel = document.getElementById('chatbot-panel');
  const closeBtn = document.getElementById('chatbot-close');
  const input = document.getElementById('chatbot-input');
  const sendBtn = document.getElementById('chatbot-send');
  const messages = document.getElementById('chatbot-messages');

  if (!btn || !panel) return;

  btn.addEventListener('click', () => panel.classList.toggle('open'));
  closeBtn?.addEventListener('click', () => panel.classList.remove('open'));

  function sendMessage(text) {
    if (!text.trim()) return;
    appendMessage(text, 'user');
    if (input) input.value = '';

    setTimeout(() => {
      const lower = text.toLowerCase();
      let reply = chatbotKnowledge.default;
      for (const [key, val] of Object.entries(chatbotKnowledge)) {
        if (lower.includes(key)) { reply = val; break; }
      }
      appendMessage(reply, 'bot');
    }, 600);
  }

  function appendMessage(text, type) {
    const div = document.createElement('div');
    div.className = type === 'bot' ? 'bot-msg' : 'user-msg';
    if (type === 'bot') {
      div.innerHTML = `<div class="bot-name">🤖 Aspire AI</div><div class="bot-msg-bubble">${text}</div>`;
    } else {
      div.innerHTML = `<div class="user-msg-bubble">${text}</div>`;
    }
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  sendBtn?.addEventListener('click', () => sendMessage(input?.value || ''));
  input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMessage(input.value); });

  document.querySelectorAll('.quick-btn').forEach(btn => {
    btn.addEventListener('click', () => sendMessage(btn.textContent));
  });
}

// ---- Notifications ----
function initNotifications() {
  const btn = document.getElementById('notif-btn');
  const dropdown = document.getElementById('notif-dropdown');

  btn?.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown?.classList.toggle('open');
  });
  document.addEventListener('click', () => dropdown?.classList.remove('open'));
}

// ---- Progress Bars Animation ----
function animateProgressBars() {
  document.querySelectorAll('.progress-bar-fill[data-width]').forEach(bar => {
    const target = bar.getAttribute('data-width');
    setTimeout(() => { bar.style.width = target; }, 300);
  });
}

// ---- File Upload Drop Zone ----
function initDropZones() {
  document.querySelectorAll('.file-drop-area').forEach(zone => {
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('dragover'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('dragover');
      const files = e.dataTransfer.files;
      if (files.length > 0) updateDropZone(zone, files[0]);
    });
    const input = zone.querySelector('input[type="file"]');
    zone.querySelector('.file-drop-text span')?.addEventListener('click', () => input?.click());
    input?.addEventListener('change', (e) => {
      if (e.target.files.length > 0) updateDropZone(zone, e.target.files[0]);
    });
  });
}

function updateDropZone(zone, file) {
  const text = zone.querySelector('.file-drop-text');
  if (text) text.innerHTML = `✅ <strong>${file.name}</strong> (${(file.size / 1024).toFixed(1)} KB)`;
}

// ---- Modal Control ----
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) { modal.classList.remove('hidden'); modal.style.display = 'flex'; }
}
function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) { modal.classList.add('hidden'); modal.style.display = 'none'; }
}

// ---- Learning Chapter Navigation ----
function initChapters() {
  const chapterCards = document.querySelectorAll('.chapter-card[data-chapter]');
  chapterCards.forEach(card => {
    card.addEventListener('click', () => {
      const chapterId = card.getAttribute('data-chapter');
      showChapter(chapterId);
    });
  });

  document.querySelectorAll('.subchapter-item[data-sub]').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.subchapter-item').forEach(s => s.classList.remove('active'));
      item.classList.add('active');
      const subId = item.getAttribute('data-sub');
      loadSubchapter(subId);
    });
  });
}

function showChapter(id) {
  document.getElementById('chapters-list')?.classList.add('hidden');
  document.getElementById('chapter-view')?.classList.remove('hidden');
  const title = document.getElementById('chapter-view-title');
  const chapterTitles = {
    '1': 'Chapter 1: Introduction to Learning Management',
    '2': 'Chapter 2: Digital Learning Strategies',
    '3': 'Chapter 3: Assessment & Evaluation Methods',
    '4': 'Chapter 4: Collaborative Learning Techniques',
  };
  if (title) title.textContent = chapterTitles[id] || 'Chapter ' + id;
}

function backToChapters() {
  document.getElementById('chapter-view')?.classList.add('hidden');
  document.getElementById('chapters-list')?.classList.remove('hidden');
}

function loadSubchapter(id) {
  const contentArea = document.getElementById('chapter-content-body');
  const contents = {
    'intro': `<h3>Welcome to this Chapter</h3><p>This introductory section covers the foundational concepts you'll need to understand before diving deeper into the material. Take your time reading through each section and make notes as you go.</p><p>Learning is most effective when you engage actively with the content — don't just read, but question, reflect, and connect ideas to what you already know.</p>`,
    'concepts': `<h3>Core Concepts</h3><p>In this section, we explore the key concepts that form the backbone of this chapter. Each concept builds on the previous one, so ensure you understand each before moving forward.</p><ul><li>Concept 1: Understanding the fundamentals</li><li>Concept 2: Applying theory to practice</li><li>Concept 3: Evaluating outcomes and adjusting strategies</li></ul>`,
    'practice': `<h3>Practical Applications</h3><p>Theory without practice is incomplete. This section provides real-world scenarios where you can apply the concepts learned. Work through each example carefully.</p><p>Consider how each application might differ in various contexts — workplace, academic, and personal settings all provide different challenges and opportunities.</p>`,
    'summary': `<h3>Chapter Summary</h3><p>You've completed the main content of this chapter. Here's a quick recap of what was covered:</p><ul><li>✅ Core principles and foundational knowledge</li><li>✅ Practical application methods</li><li>✅ Real-world examples and case studies</li></ul><p>Proceed to the quiz below to test your understanding!</p>`,
  };
  if (contentArea) contentArea.innerHTML = contents[id] || '<p>Content loading...</p>';
}

// ---- Form Validation ----
function validateForm(formId) {
  const form = document.getElementById(formId);
  if (!form) return false;
  let valid = true;
  form.querySelectorAll('[required]').forEach(field => {
    field.style.borderColor = '';
    if (!field.value.trim()) {
      field.style.borderColor = '#E74C3C';
      valid = false;
    }
  });
  return valid;
}

// ---- Trainer: Quiz Builder ----
let quizQuestions = [];
function addQuizQuestion() {
  const qText = document.getElementById('quiz-q-text')?.value;
  const options = ['quiz-opt-a', 'quiz-opt-b', 'quiz-opt-c', 'quiz-opt-d'].map(id => document.getElementById(id)?.value);
  const correct = document.querySelector('input[name="correct-opt"]:checked')?.value;

  if (!qText || options.some(o => !o) || !correct) {
    showToast('Please fill in all question fields', 'error');
    return;
  }
  quizQuestions.push({ q: qText, options, correct: parseInt(correct) });
  renderQuizBuilder();
  ['quiz-q-text', 'quiz-opt-a', 'quiz-opt-b', 'quiz-opt-c', 'quiz-opt-d'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  showToast('Question added successfully!', 'success');
}

function renderQuizBuilder() {
  const container = document.getElementById('quiz-questions-list');
  if (!container) return;
  container.innerHTML = quizQuestions.map((q, i) => `
    <div class="card mb-4">
      <div class="flex" style="justify-content:space-between">
        <strong class="text-sm">Q${i + 1}. ${q.q}</strong>
        <button onclick="removeQuestion(${i})" class="text-danger text-sm">✕ Remove</button>
      </div>
      <div class="mt-2">
        ${q.options.map((opt, j) => `
          <div class="quiz-option ${j === q.correct ? 'correct' : ''}" style="margin-bottom:6px;cursor:default">
            <div class="quiz-circle">${j === q.correct ? '✓' : ''}</div>
            <span class="text-sm">${opt}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

function removeQuestion(index) {
  quizQuestions.splice(index, 1);
  renderQuizBuilder();
}

// ---- Toast Notifications ----
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span> ${message}`;
  toast.style.cssText = `
    position:fixed; bottom:100px; left:50%; transform:translateX(-50%);
    background:${type === 'success' ? '#D1FAE5' : type === 'error' ? '#FEE2E2' : '#DBEAFE'};
    color:${type === 'success' ? '#065F46' : type === 'error' ? '#991B1B' : '#1E40AF'};
    padding:12px 24px; border-radius:8px; font-size:0.875rem;
    box-shadow:0 8px 24px rgba(0,0,0,0.15); z-index:999;
    animation:slideUp 0.3s ease;
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ---- Excel Export (Trainer) ----
function exportToExcel(data, filename) {
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(h => `"${row[h]}"`).join(','))
  ].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename + '.csv';
  link.click();
}

function exportStudentResults() {
  const data = [
    { Name: 'Alice Johnson', Score: '92%', Correct: 9, Total: 10, Grade: 'A', Date: '2024-01-15' },
    { Name: 'Bob Smith', Score: '75%', Correct: 7, Total: 10, Grade: 'C', Date: '2024-01-15' },
    { Name: 'Carol Davis', Score: '88%', Correct: 8, Total: 10, Grade: 'B', Date: '2024-01-16' },
    { Name: 'David Wilson', Score: '60%', Correct: 6, Total: 10, Grade: 'D', Date: '2024-01-16' },
    { Name: 'Eva Martinez', Score: '95%', Correct: 9, Total: 10, Grade: 'A', Date: '2024-01-17' },
  ];
  exportToExcel(data, 'ASPIREVISIONS_Exam_Results');
  showToast('Results exported successfully!', 'success');
}

function exportAssignmentGrades() {
  const data = [
    { Name: 'Alice Johnson', Assignment: 'Chapter 1 Report', Grade: 'A', Score: '95/100', Submitted: '2024-01-10', Comment: 'Excellent analysis' },
    { Name: 'Bob Smith', Assignment: 'Chapter 1 Report', Grade: 'B', Score: '82/100', Submitted: '2024-01-11', Comment: 'Good work, needs more detail' },
    { Name: 'Carol Davis', Assignment: 'Chapter 1 Report', Grade: 'A-', Score: '90/100', Submitted: '2024-01-10', Comment: 'Well structured' },
  ];
  exportToExcel(data, 'ASPIREVISIONS_Assignment_Grades');
  showToast('Assignment grades exported!', 'success');
}

// ---- Real-time Chat Simulation ----
function initGroupChat() {
  const messages = [
    { name: 'Sarah K.', text: 'Hi team! Ready to start the project?', time: '10:02 AM', own: false },
    { name: 'You', text: 'Yes! I\'ve reviewed the requirements.', time: '10:04 AM', own: true },
    { name: 'Mike R.', text: 'Same here. Let\'s divide tasks.', time: '10:05 AM', own: false },
  ];
  const container = document.getElementById('group-chat-messages');
  if (!container) return;
  container.innerHTML = messages.map(m => `
    <div class="chat-msg ${m.own ? 'own' : ''}">
      <div class="chat-msg-header">
        <span class="chat-msg-name">${m.name}</span>
        <span class="chat-msg-time">${m.time}</span>
      </div>
      <div class="chat-msg-body">${m.text}</div>
    </div>
  `).join('');
}

function sendGroupMessage() {
  const input = document.getElementById('group-chat-input');
  if (!input || !input.value.trim()) return;
  const container = document.getElementById('group-chat-messages');
  const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const div = document.createElement('div');
  div.className = 'chat-msg own';
  div.innerHTML = `
    <div class="chat-msg-header"><span class="chat-msg-name">You</span><span class="chat-msg-time">${time}</span></div>
    <div class="chat-msg-body">${input.value}</div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
  input.value = '';

  // Simulate reply
  setTimeout(() => {
    const replies = ['Great point!', 'I agree with that approach.', 'Let me look into that.', 'Good idea! 👍'];
    const names = ['Sarah K.', 'Mike R.', 'Alex T.'];
    const reply = document.createElement('div');
    reply.className = 'chat-msg';
    reply.innerHTML = `
      <div class="chat-msg-header"><span class="chat-msg-name">${names[Math.floor(Math.random()*names.length)]}</span><span class="chat-msg-time">${time}</span></div>
      <div class="chat-msg-body">${replies[Math.floor(Math.random()*replies.length)]}</div>
    `;
    container.appendChild(reply);
    container.scrollTop = container.scrollHeight;
  }, 1500);
}

// ---- Sticky Note Canvas ----
let stickyCount = 0;
function addStickyNote() {
  const canvas = document.getElementById('group-canvas');
  if (!canvas) return;
  stickyCount++;
  const colors = ['#FFF9C4', '#C8E6C9', '#BBDEFB', '#F8BBD9'];
  const color = colors[stickyCount % colors.length];
  const note = document.createElement('div');
  note.className = 'canvas-sticky';
  note.style.cssText = `left: ${50 + stickyCount * 20}px; top: ${50 + stickyCount * 15}px; background: ${color};`;
  note.contentEditable = true;
  note.textContent = 'Double-click to edit...';
  makeDraggable(note);
  canvas.appendChild(note);
}

function makeDraggable(el) {
  let ox, oy;
  el.addEventListener('mousedown', (e) => {
    ox = e.clientX - el.offsetLeft;
    oy = e.clientY - el.offsetTop;
    const move = (e) => { el.style.left = (e.clientX - ox) + 'px'; el.style.top = (e.clientY - oy) + 'px'; };
    const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  });
}

// ---- Init All ----
document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  initAuthToggle();
  initPasswordToggles();
  initTabs();
  initModuleCards();
  initChatbot();
  initNotifications();
  initDropZones();
  initChapters();
  initGroupChat();
  animateProgressBars();

  // Animate numbers
  document.querySelectorAll('.stat-value[data-count]').forEach(el => {
    const target = parseInt(el.getAttribute('data-count'));
    let current = 0;
    const step = Math.ceil(target / 40);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current + (el.getAttribute('data-suffix') || '');
      if (current >= target) clearInterval(timer);
    }, 40);
  });
});
