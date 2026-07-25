# IELTS Platform - Backend API

This is the backend API for the IELTS Practice Platform, built with **Laravel**. It handles authentication, database interactions, file uploads (Cloudinary), and business logic.

## 🛠 Tech Stack
- **Framework:** Laravel 12
- **Language:** PHP 8.2+
- **Database:** MySQL
- **Authentication:** JWT (tymon/jwt-auth)
- **File Storage:** Cloudinary
- **Server:** Apache (via XAMPP) or built-in PHP server

## ⚙️ Setup Instructions

### 1. Prerequisites
- PHP >= 8.2
- Composer
- MySQL

### 2. Installation
```bash
# Install PHP dependencies
composer install

# Environment Setup
cp .env.example .env
# Edit .env and configure your database (DB_DATABASE, DB_USERNAME, etc.)
# and Cloudinary credentials (CLOUDINARY_URL)

# Generate Application Key
php artisan key:generate

# Run Migrations & Seeders
php artisan migrate --seed
```

### 3. Running the Server
```bash
php artisan serve
```
The API will be available at `http://127.0.0.1:8000`.

## 🔑 Key Features
- **Admin Management:** Manage users, settings, and content.
- **Teacher Verification:** Handle certificate uploads and approvals.
- **Student Progress:** Track test results and performance.
- **Secure API:** Protected routes using JWT middleware.

## 📂 Directory Highlights
- `app/Http/Controllers/Admin`: Admin-specific logic (Teacher approval, Settings).
- `app/Models`: Database models (User, InstructorProfile, etc.).
- `routes/api.php`: All API endpoints are defined here.
