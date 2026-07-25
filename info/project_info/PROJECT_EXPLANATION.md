# Project Explanation: Laravel IELTS Platform

## Overview
This project is a comprehensive IELTS preparation and testing platform built with **Laravel (Backend)** and **React (Frontend)**. It allows administrators to create tests, instructors to manage batches, and students to take practice tests with automated scoring.

---

## 1. Backend Architecture (Laravel)

### Models & Database (`app/Models`)
- **[User.php](file:///Applications/XAMPP/xamppfiles/htdocs/laravel-ielts-platfrom/backend/app/Models/User.php)**: The core authentication model. Supports multiple roles (Admin, Instructor, Student) using a `role` field and a `role_user` pivot table.
- **[IeltsTest.php](file:///Applications/XAMPP/xamppfiles/htdocs/laravel-ielts-platfrom/backend/app/Models/IeltsTest.php)**: Represents a full IELTS exam. It groups multiple sections together.
- **[TestSection.php](file:///Applications/XAMPP/xamppfiles/htdocs/laravel-ielts-platfrom/backend/app/Models/TestSection.php)**: Represents a specific module (Listening, Reading, Writing, Speaking) within a test.
- **[Question.php](file:///Applications/XAMPP/xamppfiles/htdocs/laravel-ielts-platfrom/backend/app/Models/Question.php)**: Stores individual questions. Supports parent-child relationships for "Question Groups" (common in IELTS).
- **[TestResult.php](file:///Applications/XAMPP/xamppfiles/htdocs/laravel-ielts-platfrom/backend/app/Models/TestResult.php)**: Stores the final scores and band calculations for a student's completed test.
- **[Answer.php](file:///Applications/XAMPP/xamppfiles/htdocs/laravel-ielts-platfrom/backend/app/Models/Answer.php)**: Records every single answer submitted by a student for a specific test attempt.

### Controllers (`app/Http/Controllers`)
- **[StudentDashboardController.php](file:///Applications/XAMPP/xamppfiles/htdocs/laravel-ielts-platfrom/backend/app/Http/Controllers/StudentDashboardController.php)**: Handles student analytics, including total tests taken, practiced hours, and band score trends.
- **[TestExecutionController.php](file:///Applications/XAMPP/xamppfiles/htdocs/laravel-ielts-platfrom/backend/app/Http/Controllers/TestExecutionController.php)**: Manages the logic of starting a test, saving answers in real-time, and calculating final IELTS band scores.

---

## 2. Frontend Architecture (React)

### Core Pages (`frontend/src/pages`)
- **[TestTaker.jsx](file:///Applications/XAMPP/xamppfiles/htdocs/laravel-ielts-platfrom/frontend/src/pages/TestTaker.jsx)**: The complex interface where students take exams.
  - Implements a professional module-based navigation (Listening -> Reading -> Writing -> Speaking).
  - Handles audio playback for listening sections.
  - Manages real-time state of answers before submission.
- **[TestBuilder.jsx](file:///Applications/XAMPP/xamppfiles/htdocs/laravel-ielts-platfrom/frontend/src/pages/admin/TestBuilder.jsx)**: The admin tool for creating tests.
  - Allows uploading audio for listening.
  - Supports adding complex question groups with specific marks.
- **[StudentDashboard.jsx](file:///Applications/XAMPP/xamppfiles/htdocs/laravel-ielts-platfrom/frontend/src/pages/StudentDashboard.jsx)**: Provides visual feedback to students using charts and stats.

---

## 3. Key Logic & Features

### IELTS Band Calculation
The platform converts raw scores (e.g., 30/40 correct answers) into the standard IELTS 0-9 band scale. It handles the rounding logic (e.g., 6.25 rounds to 6.5, 6.75 rounds to 7.0) automatically in the backend.

### Real-time Test Navigation
In `TestTaker.jsx`, the system organizes parts by module dynamically. It ensures that students follow the standard IELTS flow while allowing them to jump between parts within a specific module easily.

### Time Management
The system tracks "Practiced Hours" by calculating the difference between `started_at` and `completed_at` timestamps, ensuring positive values and accurate reporting for student progress.
