📁 Project Structure

laravel-ielts-platform/
├── frontend/ (React.js + Tailwind CSS)
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── admin/ (Admin Panel Pages)
│   │   │   │   ├── TestBuilder.jsx
│   │   │   │   ├── QuestionBank.jsx
│   │   │   │   ├── BatchManagement.jsx
│   │   │   │   └── ... (20+ Admin components)
│   │   │   ├── TestTaker.jsx (Main Exam Interface)
│   │   │   ├── TestDetail.jsx
│   │   │   ├── StudentDashboard.jsx
│   │   │   └── ... (Auth, Blog, Profile pages)
│   │   ├── components/ (Reusable UI components)
│   │   ├── services/ (API & External service logic)
│   │   ├── store/ (Redux State Management)
│   │   └── hooks/ (Custom React Hooks)
│   ├── package.json
│   └── tailwind.config.js
│
├── backend/ (Laravel 11 + PHP 8.3)
│   ├── app/
│   │   ├── Http/Controllers/
│   │   │   ├── Admin/ (Admin Logic)
│   │   │   │   ├── TestController.php
│   │   │   │   ├── BatchController.php
│   │   │   │   └── ... (15+ Admin controllers)
│   │   │   ├── AuthController.php
│   │   │   ├── TestExecutionController.php (Exam Logic)
│   │   │   └── StudentDashboardController.php
│   │   ├── Models/ (Database Entities)
│   │   │   ├── User.php
│   │   │   ├── IeltsTest.php
│   │   │   ├── TestSection.php
│   │   │   ├── Question.php
│   │   │   └── ... (25+ Eloquent models)
│   │   └── Services/ (Business Logic Layer)
│   ├── routes/
│   │   ├── api.php (Main API endpoints)
│   │   └── web.php
│   ├── database/
│   │   ├── migrations/ (Database Schema)
│   │   └── seeders/
│   ├── config/ (App Configuration)
│   └── composer.json
│
└── text_files/ (Project Documentation & Diagrams)
    ├── Final_Summary_Updated.md (Main Documentation Index)
    ├── PROJECT_EXPLANATION.md (Logic & Flow Explanation)
    ├── ER_DIAGRAM_CONCEPTUAL.html (Design Schema)
    ├── ER_DIAGRAM_VISUAL.html (Graphical ERD)
    ├── IELTS_Updated_Architecture.md (System Design)
    ├── Project_Summary.md (Quick Overview)
    └── project_structure.md (This file)
