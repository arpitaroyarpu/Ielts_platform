# IELTS Band Score Calculator — Complete Feature Map

This document covers every file involved in the Band Score Calculator feature,
which is accessible from the navbar "Tools → Band Calculator".

---

## 1. NAVBAR LINK

File: frontend/src/components/Navbar.jsx
- The "Tools" dropdown has a "Band Calculator" link → /tools/band-calculator

---

## 2. FRONTEND ROUTING

File: frontend/src/App.jsx
- Route path: /tools/band-calculator
- Renders: <Layout><BandCalculator /></Layout>
- This is a public route (no auth required).

---

## 3. BAND CALCULATOR PAGE (CLIENT-SIDE)

File: frontend/src/pages/BandCalculator.jsx (144 lines)
- Pure client-side calculator.
- Lets the user select scores for Listening, Reading, Writing, Speaking.
- The four sections use tonal button grids with values from 9 to 1 in 0.5 steps.
- Calculation formula: Math.round(average * 2) / 2  (IELTS rounding to nearest 0.5).
- Side panel shows the Overall Band Score in a circular gauge.
- Reset button clears all selections.
- Dark mode support via useTheme().
- No API calls are made — everything is local.[]

---

## 4. BACKEND SCORING ENGINE

File: backend/app/Http/Controllers/TestExecutionController.php (388 lines)
- calculateBandScore($correct, $total) — Converts raw correct/total to an IELTS
  band score using percentage thresholds (e.g., >=95% → 9.0, >=90% → 8.5, etc.).
- startTest() — Creates a TestResult with status "in_progress".
- submitAnswer() — Stores each answer; auto-grades objective question types
  (MCQ, fill_gap, true_false, matching).
- submitTest() — Submits the full test; calculates listening/reading band scores
  from raw scores; creates StudentSubmission records for writing/speaking
  (pending manual evaluation); computes overall band by averaging available
  section scores rounded to nearest 0.5.
- getResults() / listResults() — Fetch completed test results.

File: backend/app/Http/Controllers/Admin/EvaluationController.php (175 lines)
- store() — Accepts human_score and human_feedback for a student submission.
- recalculateTestResult() — After manual grading, recalculates writing/speaking
  scores and the overall band score; sends TestGraded notification when done.
- triggerAiEvaluation() — Triggers AI-based evaluation.

File: backend/app/Http/Controllers/Admin/ResultController.php (125 lines)
- index() — Lists all test results with filtering/pagination.
- analytics() — Returns score distribution, section averages, monthly trends,
  and popular tests.

File: backend/app/Http/Controllers/StudentDashboardController.php (192 lines)
- Returns average_band_score, section_performance, target gap analysis,
  today_focus (weakest module), leaderboard, and recent_activity.

---

## 5. API ROUTES

File: backend/routes/api.php

Student routes (auth required):
  POST   tests/{id}/start              → TestExecutionController::startTest
  POST   attempts/{id}/submit-answer   → TestExecutionController::submitAnswer
  POST   attempts/{id}/submit          → TestExecutionController::submitTest
  GET    attempts/{id}/results          → TestExecutionController::getResults
  GET    student/results                → TestExecutionController::listResults

Admin/Staff routes:
  GET    admin/submissions              → EvaluationController::index
  POST   admin/submissions/{id}/evaluate   → EvaluationController::store
  POST   admin/submissions/{id}/ai-evaluate → EvaluationController::triggerAiEvaluation
  GET    admin/results                  → ResultController::index
  GET    admin/results/analytics        → ResultController::analytics
  GET    admin/results/{id}             → ResultController::show

---

## 6. DATABASE MODELS

File: backend/app/Models/TestResult.php
  Fields: overall_band_score, listening_score, reading_score, writing_score,
          speaking_score, status (in_progress/completed/graded/pending_evaluation)

File: backend/app/Models/Answer.php
  Fields: user_answer, is_correct, score_awarded

File: backend/app/Models/StudentSubmission.php
  Fields: type (writing/speaking), status (pending/processing/evaluated/reviewed),
          ai_score, ai_feedback, human_score, human_feedback

File: backend/app/Models/PerformanceMetric.php
  Fields: metric_type (overall/listening/reading/writing/speaking), value

File: backend/app/Models/TestAttempt.php (legacy/older model)
  Fields: listening_score, reading_score, writing_score, speaking_score, overall_band

File: backend/app/Models/AiRubric.php
  Fields: Rubric criteria for AI evaluation (currently a placeholder).

---

## 7. DATABASE MIGRATIONS

File: backend/database/migrations/2026_02_01_194920_create_ielts_tables.php
  Creates: test_results, questions, test_sections, ielts_tests.

File: backend/database/migrations/2026_02_04_062151_create_answers_table_v2.php
  Creates: answers table with score_awarded and is_correct.

File: backend/database/migrations/2026_02_04_000001_create_evaluation_tables.php
  Creates: student_submissions (with ai/human scores) and ai_rubrics.

---

## 8. NOTIFICATION

File: backend/app/Notifications/TestGraded.php (64 lines)
- Sent when a test is fully graded.
- Channels: database, mail.
- Includes: overall_band_score, test_title, results link.

---

## 9. STUDENT-FACING RESULT PAGES (FRONTEND)

File: frontend/src/pages/StudentResult.jsx (526 lines)
- Detailed per-question results, section band analysis with bar charts
  (Recharts), pending-evaluation banner, instructor feedback, audio playback
  for speaking answers, time spent, recommendations.
- Has its own client-side calculateBandScore() based on percentage.

File: frontend/src/pages/StudentResults.jsx (133 lines)
- Lists all completed/graded tests with status badges and overall band scores.

---

## 10. ADMIN RESULT PAGES (FRONTEND)

File: frontend/src/pages/admin/Results.jsx (245 lines)
  Admin view of all test results with filtering and color-coded scores.

File: frontend/src/pages/admin/ResultDetails.jsx (280 lines)
  Detailed admin view with section scores, answer review, instructor feedback.

File: frontend/src/pages/admin/EvaluationQueue.jsx (636 lines)
  Grading panel for writing/speaking; score input (0–9, 0.5 steps) + feedback form.

File: frontend/src/pages/admin/Analytics.jsx (160 lines)
  Charts: score distribution, section averages, monthly performance trends.

---

## 11. ADMIN LAYOUT (SIDEBAR)

File: frontend/src/layouts/AdminLayout.jsx
- "Results & Reports → Band Score Analysis" links to /admin/analytics.
- "Student Success → Progress Tracking / Performance History" links to
  /admin/results?view=progress|performance.

---

## DATA FLOW SUMMARY

BandCalculator (client-side only):
  User selects scores → formula calculates overall → displayed immediately.
  No backend/database interaction.

Real test scoring:
  Student takes test → TestExecutionController auto-grades objective sections
  → creates StudentSubmission for writing/speaking → admin grades manually
  via EvaluationController → recalculateTestResult() updates overall band
  → TestGraded notification sent → student views results on StudentResult page.
