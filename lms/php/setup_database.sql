-- ============================================
-- ASPIRE VISIONS LMS - Full Database Setup v6
-- ============================================
-- 1. Open phpMyAdmin → http://localhost/phpmyadmin
-- 2. Create database named: aspire_visions
-- 3. Click Import → choose this file → Go
-- ============================================

CREATE DATABASE IF NOT EXISTS aspire_visions
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aspire_visions;

-- ============================================
-- USERS
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    first_name    VARCHAR(100) NOT NULL,
    last_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password      VARCHAR(255) NOT NULL,
    account_type  ENUM('student','trainer') NOT NULL DEFAULT 'student',
    phone         VARCHAR(20),
    specialization VARCHAR(255),
    bio           TEXT,
    avatar_url    VARCHAR(500),
    is_active     TINYINT(1) DEFAULT 1,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- COURSES  (a trainer creates a course)
-- ============================================
CREATE TABLE IF NOT EXISTS courses (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    trainer_id  INT NOT NULL,
    title       VARCHAR(255) NOT NULL,
    description TEXT,
    code        VARCHAR(20) NOT NULL UNIQUE,   -- students use this code to enroll
    is_active   TINYINT(1) DEFAULT 1,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trainer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- ENROLLMENTS  (student joins a course)
-- ============================================
CREATE TABLE IF NOT EXISTS enrollments (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    course_id  INT NOT NULL,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_enroll (student_id, course_id),
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id)  REFERENCES courses(id) ON DELETE CASCADE
);

-- ============================================
-- CHAPTERS  (belong to a course)
-- ============================================
CREATE TABLE IF NOT EXISTS chapters (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    course_id   INT NOT NULL,
    trainer_id  INT NOT NULL,
    title       VARCHAR(255) NOT NULL,
    description TEXT,
    order_num   INT DEFAULT 1,
    estimated_duration VARCHAR(50),
    is_published TINYINT(1) DEFAULT 1,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id)  REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (trainer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- SUBCHAPTERS
-- ============================================
CREATE TABLE IF NOT EXISTS subchapters (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    chapter_id INT NOT NULL,
    title      VARCHAR(255) NOT NULL,
    content    LONGTEXT,
    order_num  INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE
);

-- ============================================
-- QUIZ QUESTIONS  (per chapter, for learning)
-- ============================================
CREATE TABLE IF NOT EXISTS quiz_questions (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    chapter_id     INT NOT NULL,
    question_text  TEXT NOT NULL,
    option_a       VARCHAR(500) NOT NULL,
    option_b       VARCHAR(500) NOT NULL,
    option_c       VARCHAR(500),
    option_d       VARCHAR(500),
    correct_option TINYINT NOT NULL DEFAULT 0,  -- 0=A,1=B,2=C,3=D
    order_num      INT DEFAULT 1,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE
);

-- ============================================
-- EXAM QUESTIONS  (course-level exam)
-- ============================================
CREATE TABLE IF NOT EXISTS exam_questions (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    course_id      INT NOT NULL,
    trainer_id     INT NOT NULL,
    question_text  TEXT NOT NULL,
    option_a       VARCHAR(500) NOT NULL,
    option_b       VARCHAR(500) NOT NULL,
    option_c       VARCHAR(500),
    option_d       VARCHAR(500),
    correct_option TINYINT NOT NULL DEFAULT 0,
    order_num      INT DEFAULT 1,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id)  REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (trainer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- STUDENT PROGRESS
-- ============================================
CREATE TABLE IF NOT EXISTS student_progress (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    student_id   INT NOT NULL,
    chapter_id   INT NOT NULL,
    progress_pct INT DEFAULT 0,
    completed    TINYINT(1) DEFAULT 0,
    last_accessed TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_progress (student_id, chapter_id),
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE
);

-- ============================================
-- ASSIGNMENTS  (belong to a course)
-- ============================================
CREATE TABLE IF NOT EXISTS assignments (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    course_id   INT NOT NULL,
    trainer_id  INT NOT NULL,
    title       VARCHAR(255) NOT NULL,
    description LONGTEXT NOT NULL,
    due_date    DATE,
    max_score   INT DEFAULT 100,
    priority    ENUM('high','medium','low') DEFAULT 'medium',
    is_active   TINYINT(1) DEFAULT 1,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id)  REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (trainer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- ASSIGNMENT SUBMISSIONS
-- ============================================
CREATE TABLE IF NOT EXISTS assignment_submissions (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    student_id    INT NOT NULL,
    file_url      VARCHAR(500),
    notes         TEXT,
    grade         VARCHAR(10),
    score         INT,
    trainer_comment TEXT,
    status        ENUM('submitted','graded') DEFAULT 'submitted',
    submitted_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    graded_at     DATETIME,
    UNIQUE KEY uq_submission (assignment_id, student_id),
    FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id)    REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- EXAM RESULTS
-- ============================================
CREATE TABLE IF NOT EXISTS exam_results (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    student_id      INT NOT NULL,
    course_id       INT NOT NULL,
    score           INT NOT NULL,
    correct_answers INT NOT NULL,
    total_questions INT NOT NULL,
    grade           CHAR(2),
    time_taken      INT,
    taken_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id)  REFERENCES courses(id) ON DELETE CASCADE
);

-- ============================================
-- LIVE MEETINGS  (belong to a course)
-- ============================================
CREATE TABLE IF NOT EXISTS live_meetings (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    course_id     INT NOT NULL,
    trainer_id    INT NOT NULL,
    title         VARCHAR(255) NOT NULL,
    description   TEXT,
    meeting_link  VARCHAR(1000) NOT NULL,
    meeting_date  DATE NOT NULL,
    meeting_time  TIME NOT NULL,
    type          ENUM('upcoming','past_recording') DEFAULT 'upcoming',
    recording_url VARCHAR(1000),
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id)  REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (trainer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- NOTIFICATIONS
-- ============================================
CREATE TABLE IF NOT EXISTS notifications (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT NOT NULL,
    type       ENUM('meeting','grade','assignment','quiz','system') DEFAULT 'system',
    title      VARCHAR(255) NOT NULL,
    message    TEXT,
    is_read    TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- DEMO SEED DATA
-- Both passwords = "demo123"
-- ============================================
INSERT IGNORE INTO users (id, first_name, last_name, email, password, account_type, specialization) VALUES
(1, 'Dr. Sarah', 'Williams', 'trainer@aspire.com', 'demo123', 'trainer', 'Learning Management & Educational Technology'),
(2, 'Alex',      'Johnson',  'student@aspire.com', 'demo123', 'student', NULL);

-- Demo course
INSERT IGNORE INTO courses (id, trainer_id, title, description, code) VALUES
(1, 1, 'Learning Management Systems', 'A comprehensive course on LMS platforms, digital learning, and educational technology.', 'ASPIRE101');

-- Auto-enroll demo student
INSERT IGNORE INTO enrollments (student_id, course_id) VALUES (2, 1);

-- Seed chapters (linked to course 1)
INSERT IGNORE INTO chapters (id, course_id, trainer_id, title, description, order_num, estimated_duration, is_published) VALUES
(1, 1, 1, 'Introduction to Learning Management',  'Foundational concepts of LMS platforms',        1, '45 min', 1),
(2, 1, 1, 'Digital Learning Strategies',          'Modern approaches to digital education',         2, '60 min', 1),
(3, 1, 1, 'Assessment & Evaluation Methods',      'Formative and summative assessment techniques',  3, '50 min', 1),
(4, 1, 1, 'Collaborative Learning Techniques',    'Group work and peer learning strategies',        4, '75 min', 1);

-- Seed subchapters
INSERT IGNORE INTO subchapters (chapter_id, title, content, order_num) VALUES
(1, '1.1 What is an LMS?',        '<h3>What is a Learning Management System?</h3><p>A Learning Management System (LMS) is a software platform designed to create, deliver, and manage educational content. It allows trainers to upload materials, create assessments, track student progress, and communicate with learners — all in one place.</p><h4>Key Features of an LMS</h4><ul><li>Content delivery and organization</li><li>Student enrollment and management</li><li>Assessment and grading tools</li><li>Progress tracking and analytics</li><li>Communication tools</li></ul>', 1),
(1, '1.2 Core Concepts',          '<h3>Core LMS Concepts</h3><p>Understanding the core concepts helps you use an LMS effectively. These include course structure, learner management, content formats, and assessment strategies.</p><p>Content in an LMS is typically organized into courses → chapters → lessons. This hierarchy makes navigation intuitive for students.</p>', 2),
(1, '1.3 Practical Applications', '<h3>LMS in Practice</h3><p>Organizations worldwide use LMS platforms for employee onboarding, compliance training, academic education, and professional development. The flexibility of an LMS makes it suitable for both synchronous (live) and asynchronous (self-paced) learning.</p>', 3),
(2, '2.1 Digital Tools Overview', '<h3>Digital Learning Tools</h3><p>Modern digital education relies on a variety of tools: video lectures, interactive quizzes, discussion forums, and collaborative workspaces. Each serves a distinct purpose in the learning journey.</p>', 1),
(2, '2.2 Online Engagement',      '<h3>Keeping Students Engaged Online</h3><p>Engagement is the biggest challenge in online learning. Effective strategies include short video content, frequent low-stakes quizzes, peer collaboration, and timely feedback from instructors.</p>', 2),
(3, '3.1 Types of Assessment',    '<h3>Assessment in Digital Learning</h3><p>Assessments fall into two categories: <strong>formative</strong> (ongoing, low-stakes checks) and <strong>summative</strong> (end-of-unit, high-stakes evaluations). Both are essential for measuring learning outcomes.</p>', 1),
(4, '4.1 Group Work Strategies',  '<h3>Collaborative Learning Online</h3><p>Collaborative learning builds critical thinking and communication skills. In an online environment, this includes group projects, peer review, shared documents, and discussion boards.</p>', 1);

-- Seed exam questions (for course 1)
INSERT IGNORE INTO exam_questions (course_id, trainer_id, question_text, option_a, option_b, option_c, option_d, correct_option, order_num) VALUES
(1, 1, 'What does LMS stand for?', 'Learning Management System', 'Learning Monitoring Software', 'Learner Module Setup', 'Learning Media Service', 0, 1),
(1, 1, 'Which of the following is a core feature of an LMS?', 'Video editing', 'Progress tracking and analytics', 'Social media integration', 'E-commerce checkout', 1, 2),
(1, 1, 'What is a formative assessment?', 'A high-stakes final exam', 'A portfolio submission', 'Ongoing low-stakes check for understanding', 'A peer review process', 2, 3),
(1, 1, 'Which type of learning allows students to study at their own pace?', 'Synchronous', 'Asynchronous', 'Hybrid only', 'Face-to-face only', 1, 4),
(1, 1, 'What is the main purpose of a Learning Management System?', 'To replace teachers entirely', 'To organize, deliver, and track educational content', 'To build mobile apps for education', 'To manage school finances', 1, 5),
(1, 1, 'Which strategy best improves online student engagement?', 'Longer, comprehensive video lectures', 'Short content with frequent quizzes and feedback', 'Removing all deadlines', 'Reducing course content', 1, 6),
(1, 1, 'In an LMS, content is typically organized as:', 'Files → Folders → Archives', 'Courses → Chapters → Lessons', 'Topics → Modules → Tasks', 'Units → Pages → Notes', 1, 7),
(1, 1, 'What does "enrollment" mean in an LMS context?', 'Paying course fees', 'A student joining a course to access its content', 'A trainer publishing a chapter', 'An admin resetting passwords', 1, 8),
(1, 1, 'Collaborative learning in an online setting includes:', 'Individual timed tests only', 'Group projects, peer review, and shared documents', 'Reading textbooks without interaction', 'Watching recorded lectures only', 1, 9),
(1, 1, 'Which of these is an example of summative assessment?', 'Weekly quizzes', 'Class participation', 'End-of-course final exam', 'Daily check-ins', 2, 10);

-- Seed assignment (linked to course 1)
INSERT IGNORE INTO assignments (course_id, trainer_id, title, description, due_date, max_score, priority) VALUES
(1, 1, 'Chapter 2: Digital Learning Analysis Report',
 'Write a 500-word analysis on how digital learning strategies have transformed modern education. Include at least 3 specific examples.',
 DATE_ADD(CURDATE(), INTERVAL 7 DAY), 100, 'medium');

-- Seed a meeting (linked to course 1)
INSERT IGNORE INTO live_meetings (course_id, trainer_id, title, description, meeting_link, meeting_date, meeting_time, type) VALUES
(1, 1, 'Digital Learning Fundamentals Q&A', 'Live walkthrough of Chapter 2 content with Q&A',
 'https://zoom.us/j/example-meeting-link', CURDATE(), '15:00:00', 'upcoming');
