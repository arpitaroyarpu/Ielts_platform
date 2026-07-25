# 📘 Beginner-Friendly Project Report: IELTS Practice Platform

## 1. Introduction
Welcome to the **IELTS Practice Platform**! This is a web application designed to help students prepare for the IELTS exam (International English Language Testing System). It connects three types of users:
- **Students:** Who want to practice Reading, Writing, Listening, and Speaking tests.
- **Teachers:** Who review writing tasks, grade speaking tests, and provide feedback.
- **Admins:** Who manage users, payments, and platform settings.

Think of it as a virtual school specifically for IELTS preparation.

---

## 2. Technology Stack (Tools We Used)
We built this project using modern, popular technologies. Here's a simple breakdown:

### 🎨 Frontend (What you see)
- **React.js:** A library for building user interfaces. It makes the website interactive and fast (Single Page Application).
- **Vite:** A tool that runs the frontend server very quickly.
- **Tailwind CSS:** A utility-first CSS framework for styling (making the site look good) without writing tons of custom CSS files.
- **Axios:** A tool for the frontend to "talk" to the backend (sending and receiving data).

### ⚙️ Backend (The brain)
- **Laravel (PHP):** A powerful framework that handles the logic, security, and database connections.
- **MySQL:** The database where we store user info, test scores, and settings.
- **JWT (JSON Web Tokens):** A secure way to handle user logins.
- **Cloudinary:** A service to store files like profile pictures and certificate PDFs.

---

## 3. Project Structure
The project is divided into two main folders:

1.  **`/frontend`**: Contains all the React code.
    -   `src/pages`: The different screens (Login, Dashboard, Profile).
    -   `src/components`: Reusable parts like buttons, navbars, and modals.
    -   `src/api`: Settings for connecting to the backend.

2.  **`/backend`**: Contains all the Laravel code.
    -   `app/Models`: Definitions of data (User, Test, Result).
    -   `app/Http/Controllers`: The logic for each action (e.g., "Register User", "Upload File").
    -   `routes/api.php`: The list of available API addresses the frontend can call.
    -   `database/migrations`: Instructions for creating database tables.

---

## 4. Key Features

### 👨‍🎓 For Students
- **Dashboard:** View progress and recent test scores.
- **Practice Tests:** Take Reading, Listening, Writing, and Speaking modules.
- **Results:** Get instant scores for Reading/Listening and feedback for Writing/Speaking.

### 👩‍🏫 For Teachers
- **Profile Management:** Upload certifications (IELTS certificate) and details.
- **Review System:** Grade student writing and speaking submissions.
- **Students List:** View and manage assigned students.

### 🛡️ For Admins
- **User Management:** Approve teachers, ban users, or reset passwords.
- **Content Management:** Add new practice tests and questions.
- **System Settings:** Configure platform details.

---

## 5. How to Run the Project (Step-by-Step)

### Prerequisites
Make sure you have these installed:
1.  **XAMPP:** For the PHP server and MySQL database.
2.  **Node.js:** To run the frontend.
3.  **Composer:** To manage PHP dependencies.

### Step 1: Backend Setup
1.  Open a terminal in the `/backend` folder.
2.  Run `composer install` to download PHP libraries.
3.  Copy `.env.example` to `.env` and configure your database settings.
4.  Run `php artisan migrate --seed` to set up the database.
5.  Run `php artisan serve` to start the backend server (usually at `http://127.0.0.1:8000`).

### Step 2: Frontend Setup
1.  Open a new terminal in the `/frontend` folder.
2.  Run `npm install` to download JavaScript libraries.
3.  Run `npm run dev` to start the frontend server (usually at `http://localhost:5173`).

### Step 3: Access
Open your browser and go to the link shown in the frontend terminal (e.g., `http://localhost:5173`).

---

## 6. Common Workflows

### 📝 Registration Flow
1.  User signs up as a Student or Teacher.
2.  **Students** get immediate access.
3.  **Teachers** upload a certificate and wait for Admin approval.

### ✅ Admin Approval Flow
1.  Admin logs in.
2.  Goes to "Teacher Management".
3.  Views a teacher's profile and certificate.
4.  Clicks "Approve" to enable the teacher's account.

---

## 7. Troubleshooting Tips
- **"Failed to load PDF":** Check if the Cloudinary credentials in `.env` are correct.
- **"CORS Error":** Ensure the backend server is running and the frontend is pointing to the correct backend URL.
- **"500 Server Error":** Check the `backend/storage/logs/laravel.log` file for details.

---

This report provides a high-level overview to help you get started. For detailed code documentation, please refer to the specific `README.md` files in the `backend` and `frontend` directories.
