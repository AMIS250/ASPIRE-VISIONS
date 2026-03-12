# ASPIRE VISIONS LMS
## Setup & Installation Guide

---

## 📋 System Requirements

- **XAMPP** (Apache + MySQL + PHP 7.4+)
- A modern web browser (Chrome, Firefox, Edge)
- VS Code (for editing)

---

## 🚀 Quick Setup (XAMPP)

### Step 1 — Copy Files
Copy the entire `aspire-visions` folder to your XAMPP `htdocs` directory:
```
C:\xampp\htdocs\aspire-visions\     (Windows)
/Applications/XAMPP/htdocs/aspire-visions/   (Mac)
```

### Step 2 — Start XAMPP
1. Open XAMPP Control Panel
2. Start **Apache**
3. Start **MySQL**

### Step 3 — Create Database
1. Open your browser → go to `http://localhost/phpmyadmin`
2. Click **"New"** on the left panel
3. Create a database named: `aspire_visions`
4. Select the `aspire_visions` database
5. Click **"Import"** tab
6. Choose file: `aspire-visions/php/setup_database.sql`
7. Click **"Go"** — this will create all tables + seed demo data

### Step 4 — Open the LMS
Visit: **http://localhost/aspire-visions/**

---

## 🔑 Demo Login Credentials

| Account Type | Email | Password |
|---|---|---|
| Student | student@aspire.com | demo123 |
| Trainer | trainer@aspire.com | demo123 |

---

## 📁 File Structure

```
aspire-visions/
│
├── index.html              ← Login page
├── register.html           ← Registration page
├── forgot-password.html    ← Password reset page
├── student-dashboard.html  ← Full student portal
├── trainer-dashboard.html  ← Full trainer portal
│
├── css/
│   └── main.css            ← All styles (Deep Blue & Gold theme)
│
├── js/
│   └── main.js             ← All frontend JavaScript
│
├── php/
│   ├── config.php          ← Database connection config
│   ├── setup_database.sql  ← Run this to create all DB tables
│   ├── login.php           ← Login API
│   ├── register.php        ← Register API
│   ├── forgot_password.php ← Password reset API
│   ├── assignments.php     ← Assignments CRUD API
│   ├── exam_results.php    ← Exam results API
│   ├── meetings.php        ← Live meetings API
│   └── learning.php        ← Chapters & content API
│
└── uploads/                ← Auto-created for file uploads
    └── submissions/        ← Student assignment files
```

---

## ✨ Features Overview

### 👨‍🎓 Student Portal
- **Dashboard** — Progress overview, quick stats, module shortcuts
- **Books Library** — Course books and reference materials
- **Learning** — Chapters with sub-chapters, notes, trainer videos, and quizzes
- **Exam Simulation** — Timed MCQ exam with instant results + PDF print
- **Group Work** — Virtual collaboration room with whiteboard & real-time chat
- **Live Meetings** — View upcoming meetings, past recordings, get notified
- **Assignments** — View, submit, and check grades on assignments
- **AI Chatbot** — Ask questions about the LMS (bottom right corner)

### 👩‍🏫 Trainer Portal
- **Dashboard** — Student overview, submission inbox, exam results table
- **Students** — Full student list with progress bars + Excel export
- **Learning Content** — Rich text editor for notes, video uploads, sub-chapter management
- **Exams & Quizzes** — Build MCQ quizzes and exams, view all student results
- **Assignments** — Create assignments, grade submissions, leave comments
- **Live Meetings** — Post meeting links (Zoom/Teams/Meet), upload recordings
- **Group Work** — Assign projects, monitor real-time collaboration
- **AI Chatbot** — Trainer-specific help assistant

---

## 🔧 Customization

### Change Database Password
Edit `php/config.php`:
```php
define('DB_PASS', 'your_mysql_password');
```

### Change Trainer Registration Code
Edit `php/register.php`, line ~35:
```php
if ($trainer_code !== 'YOUR_NEW_CODE') {
```

### Change LMS Colors
Edit `css/main.css`, update CSS variables at the top:
```css
:root {
  --primary: #0A1628;   /* Deep Navy */
  --gold: #C9A84C;      /* Gold accent */
  --accent: #4A90D9;    /* Blue accent */
}
```

### Add Real Email (Password Reset)
Edit `php/forgot_password.php`, uncomment and update:
```php
mail($email, "Reset Password - ASPIRE VISIONS", "Your reset link: ...");
```
Or use PHPMailer with SMTP for better deliverability.

---

## 🔒 Security Notes (for Production)

1. Change MySQL password from default (blank)
2. Update `DB_PASS` in `config.php`
3. Remove the demo password check in `login.php`
4. Enable HTTPS (SSL certificate)
5. Set proper file upload limits in `php.ini`
6. Add rate limiting to login endpoints
7. Move `config.php` outside public web root

---

## 📞 Support

ASPIRE VISIONS LMS — Built with ❤️ using HTML, CSS, JavaScript, PHP & MySQL (XAMPP)
