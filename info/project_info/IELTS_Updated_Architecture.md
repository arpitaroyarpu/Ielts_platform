# IELTS Practice Platform - Updated Architecture
## React.js + Tailwind CSS + Laravel 11 + MySQL + Cloudinary

**Version:** 2.0  
**Date:** February 2, 2026  
**Technology Stack:** React.js, Laravel 11, MySQL, Cloudinary

---

## Table of Contents
1. [System Architecture](#1-system-architecture)
2. [Technology Stack](#2-technology-stack)
3. [Frontend Architecture](#3-frontend-architecture)
4. [Backend Architecture](#4-backend-architecture)
5. [Database Design (MySQL)](#5-database-design-mysql)
6. [Cloudinary Integration](#6-cloudinary-integration)
7. [API Specifications](#7-api-specifications)

---

## 1. System Architecture

### 1.1 Three-Tier Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│         PRESENTATION TIER (Frontend)                        │
│  React.js | Tailwind CSS | JavaScript (ES6+)                │
│  Redux Toolkit | Professional Module Navigation             │
│  SPA with Responsive Design                                 │
└──────────────┬──────────────────────────────────────────────┘
               │ HTTPS REST API
┌──────────────▼──────────────────────────────────────────────┐
│      APPLICATION TIER (Backend)                             │
│  Laravel 11 | PHP 8.3 | MVC Pattern                         │
│  Eloquent ORM & MySQL 8.0                                   │
│  Authentication (JWT) | IELTS Band Scoring logic            │
└──────────────┬──────────────────────────────────────────────┘
       ┌───────┴────────┬──────────┬──────────┐
       │                │          │          │
    ┌──▼──┐   ┌────────▼───┐  ┌──▼──┐  ┌───▼────┐
    │Redis│   │MySQL 8.0   │  │Queue│  │Cloudinary
    │Cache│   │Database    │  │Jobs │  │CDN Storage
    └─────┘   └────────────┘  └─────┘  └────────┘
```

### 1.2 Request/Response Flow

```
User Browser
    ↓
React.js SPA (Single Page Application)
    ↓
HTTP/REST API + WebSocket (SSL/TLS)
    ↓
Laravel 11 API Server (MVC)
    ├→ Authentication Middleware (JWT)
    ├→ Route Handler (Controller)
    ├→ Business Logic (Service Layer)
    ├→ Data Access (Eloquent Model)
    └→ Response (JSON)
    ↓
MySQL Database / Cloudinary / Cache
    ↓
Response back to React.js
    ↓
Update UI (Re-render Components)
```

---

## 2. Technology Stack

### 2.1 Frontend Stack

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| **Framework** | React.js | 18.2+ | UI rendering, component state |
| **Styling** | Tailwind CSS | 3.3+ | Utility-first CSS framework |
| **State Management** | Redux/Context API | 4.2+ | Global state management |
| **HTTP Client** | Axios | 1.4+ | REST API requests |
| **Real-time** | Socket.io Client | 4.5+ | WebSocket communication |
| **Routing** | React Router | 6.8+ | Client-side routing |
| **Build Tool** | Webpack/Vite | 5.x+ | Module bundling |
| **Testing** | Jest + React Testing Library | Latest | Unit/Integration tests |
| **Package Manager** | npm/yarn | Latest | Dependency management |

### 2.2 Backend Stack

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| **Framework** | Laravel | 11.x | Web framework, routing, middleware |
| **Language** | PHP | 8.3+ | Server-side programming |
| **ORM** | Eloquent | Built-in | Database abstraction layer |
| **API** | REST | Custom | JSON API endpoints |
| **Authentication** | JWT (tymon/jwt-auth) | 2.x | Token-based auth |
| **Validation** | Laravel Validation | Built-in | Input validation |
| **Cache** | Redis | 7.0+ | Session & cache storage |
| **Queue** | Laravel Queue | Built-in | Async job processing |
| **Testing** | PHPUnit/Pest | Latest | Unit/Feature tests |

### 2.3 Database

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| **Primary DB** | MySQL | 8.0+ | Relational database |
| **Caching** | Redis | 7.0+ | Session storage, caching |
| **Search** | MySQL Full-text | Built-in | Full-text search |

### 2.4 Cloud Services

| Service | Provider | Purpose |
|---------|----------|---------|
| **Image/Video Storage** | Cloudinary | Images, audio, video hosting |
| **CDN** | Cloudinary CDN | Global content delivery |
| **Audio Processing** | Cloudinary Media API | Audio transcoding |
| **Video Streaming** | Cloudinary | HLS/DASH streaming |

---

## 3. Frontend Architecture

### 3.1 React.js Project Structure

```
frontend/
├── public/
│   ├── index.html
│   └── favicon.ico
├── src/
│   ├── index.js
│   ├── App.jsx
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── TestPage.jsx
│   │   ├── ListeningTestPage.jsx
│   │   ├── ReadingTestPage.jsx
│   │   ├── WritingTestPage.jsx
│   │   ├── SpeakingTestPage.jsx
│   │   └── ResultsPage.jsx
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── Sidebar.jsx
│   │   ├── ListeningModule.jsx
│   │   ├── ReadingModule.jsx
│   │   ├── WritingModule.jsx
│   │   ├── SpeakingModule.jsx
│   │   ├── AudioPlayer.jsx
│   │   ├── Timer.jsx
│   │   └── ProgressBar.jsx
│   ├── services/
│   │   ├── api.js (Axios instance)
│   │   ├── authService.js
│   │   ├── testService.js
│   │   └── cloudinaryService.js
│   ├── store/
│   │   ├── index.js (Redux store)
│   │   ├── authSlice.js
│   │   ├── testSlice.js
│   │   └── userSlice.js
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useTest.js
│   │   └── useAudio.js
│   ├── styles/
│   │   ├── globals.css
│   │   └── tailwind.config.js
│   └── utils/
│       ├── validators.js
│       ├── formatters.js
│       └── constants.js
├── package.json
├── package-lock.json
└── webpack.config.js
```

### 3.2 React Components Example

```jsx
// src/pages/SpeakingTestPage.jsx
import React, { useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import AudioRecorder from '../components/AudioRecorder';
import Timer from '../components/Timer';
import axios from 'axios';

export default function SpeakingTestPage() {
  const { testId } = useParams();
  const [recording, setRecording] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleAudioSubmit = async (audioBlob) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');
      formData.append('test_id', testId);

      // Upload to Cloudinary
      const cloudinaryResponse = await axios.post(
        '/api/upload/audio',
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      );

      const audioUrl = cloudinaryResponse.data.secure_url;
      setRecording(audioUrl);

      // Process with Laravel backend
      const analysisResponse = await axios.post(
        `/api/speaking/${testId}/analyze`,
        { audio_url: audioUrl }
      );

      setFeedback(analysisResponse.data);
    } catch (error) {
      console.error('Error processing audio:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">
          IELTS Speaking Test
        </h1>

        <div className="grid grid-cols-3 gap-8">
          {/* Recording Section */}
          <div className="col-span-2 bg-white rounded-lg shadow-lg p-8">
            <Timer duration={180} />
            <AudioRecorder onSubmit={handleAudioSubmit} />
            
            {recording && (
              <div className="mt-6 p-4 bg-blue-50 rounded">
                <audio src={recording} controls className="w-full" />
              </div>
            )}
          </div>

          {/* Feedback Section */}
          {feedback && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold mb-4">Your Results</h3>
              <div className="space-y-4">
                <ScoreBox 
                  label="Pronunciation" 
                  score={feedback.pronunciation_score}
                />
                <ScoreBox 
                  label="Fluency" 
                  score={feedback.fluency_score}
                />
                <ScoreBox 
                  label="Vocabulary" 
                  score={feedback.vocabulary_score}
                />
                <ScoreBox 
                  label="Grammar" 
                  score={feedback.grammar_score}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ScoreBox({ label, score }) {
  return (
    <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded">
      <p className="text-sm text-gray-600">{label}</p>
      <p className="text-3xl font-bold text-blue-600">{score}</p>
    </div>
  );
}
```

### 3.3 Axios API Service

```javascript
// src/services/api.js
import axios from 'axios';
import store from '../store';
import { logout } from '../store/authSlice';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      store.dispatch(logout());
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### 3.4 Redux State Management

```javascript
// src/store/authSlice.js
import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: localStorage.getItem('auth_token') || null,
    isAuthenticated: !!localStorage.getItem('auth_token'),
    isLoading: false,
    error: null,
  },
  reducers: {
    loginStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      const { user, token } = action.payload;
      state.user = user;
      state.token = token;
      state.isAuthenticated = true;
      state.isLoading = false;
      localStorage.setItem('auth_token', token);
    },
    loginFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('auth_token');
    },
  },
});

export const { loginStart, loginSuccess, loginFailure, logout } = authSlice.actions;
export default authSlice.reducer;
```

---

## 4. Backend Architecture

### 4.1 Laravel Project Structure

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── AuthController.php
│   │   │   ├── TestController.php
│   │   │   ├── ListeningController.php
│   │   │   ├── ReadingController.php
│   │   │   ├── WritingController.php
│   │   │   ├── SpeakingController.php
│   │   │   ├── DashboardController.php
│   │   │   └── CloudinaryController.php
│   │   ├── Middleware/
│   │   │   ├── Authenticate.php
│   │   │   ├── JwtMiddleware.php
│   │   │   └── RateLimit.php
│   │   └── Requests/
│   │       ├── LoginRequest.php
│   │       ├── RegisterRequest.php
│   │       └── SubmitAnswersRequest.php
│   ├── Models/
│   │   ├── User.php
│   │   ├── Test.php
│   │   ├── Question.php
│   │   ├── TestAttempt.php
│   │   ├── Answer.php
│   │   ├── SpeakingRecording.php
│   │   ├── WritingSubmission.php
│   │   └── Subscription.php
│   ├── Services/
│   │   ├── AuthService.php
│   │   ├── TestService.php
│   │   ├── ScoringService.php
│   │   ├── CloudinaryService.php
│   │   └── AnalyticsService.php
│   ├── Jobs/
│   │   ├── ProcessSpeechToText.php
│   │   ├── AnalyzePronunciation.php
│   │   ├── GenerateWritingFeedback.php
│   │   └── SendNotificationEmail.php
│   └── Events/
│       ├── TestCompleted.php
│       ├── AnswerSubmitted.php
│       └── UserRegistered.php
├── routes/
│   └── api.php
├── config/
│   ├── app.php
│   ├── database.php
│   ├── cloudinary.php
│   └── jwt.php
├── database/
│   ├── migrations/
│   ├── seeders/
│   └── factories/
├── tests/
│   ├── Feature/
│   │   ├── AuthTest.php
│   │   ├── TestExecutionTest.php
│   │   └── SpeakingTest.php
│   └── Unit/
│       ├── ScoringServiceTest.php
│       └── AnalyticsServiceTest.php
├── .env.example
├── .env
├── composer.json
└── artisan
```

### 4.2 Laravel Routes (API)

```php
// routes/api.php
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TestController;
use App\Http\Controllers\SpeakingController;
use App\Http\Controllers\WritingController;
use App\Http\Controllers\DashboardController;

// Authentication
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/refresh', [AuthController::class, 'refresh']);

// Protected routes
Route::middleware('auth:api')->group(function () {
    // Auth
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    
    // Tests
    Route::get('/tests', [TestController::class, 'index']);
    Route::get('/tests/{test}', [TestController::class, 'show']);
    Route::post('/tests/{test}/start', [TestController::class, 'startTest']);
    Route::get('/tests/{testAttempt}/questions', [TestController::class, 'getQuestions']);
    
    // Speaking
    Route::post('/speaking/{testAttempt}/upload', [SpeakingController::class, 'upload']);
    Route::post('/speaking/{testAttempt}/analyze', [SpeakingController::class, 'analyze']);
    Route::get('/speaking/{testAttempt}/results', [SpeakingController::class, 'getResults']);
    
    // Writing
    Route::post('/writing/{testAttempt}/submit', [WritingController::class, 'submit']);
    Route::post('/writing/{testAttempt}/feedback', [WritingController::class, 'generateFeedback']);
    
    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/dashboard/analytics', [DashboardController::class, 'analytics']);
    Route::get('/dashboard/weak-areas', [DashboardController::class, 'weakAreas']);
});
```

### 4.3 Authentication Controller

```php
// app/Http/Controllers/AuthController.php
<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use Illuminate\Support\Facades\Hash;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\JWTException;

class AuthController extends Controller
{
    public function register(RegisterRequest $request)
    {
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'student',
        ]);

        return response()->json([
            'message' => 'User registered successfully',
            'user' => $user,
        ], 201);
    }

    public function login(LoginRequest $request)
    {
        $credentials = $request->only('email', 'password');

        try {
            if (!$token = JWTAuth::attempt($credentials)) {
                return response()->json([
                    'error' => 'Invalid credentials'
                ], 401);
            }
        } catch (JWTException $e) {
            return response()->json([
                'error' => 'Could not create token'
            ], 500);
        }

        return response()->json([
            'token' => $token,
            'user' => auth()->user(),
            'type' => 'Bearer',
            'expires_in' => auth()->factory()->getTTL() * 60
        ]);
    }

    public function me()
    {
        return response()->json(auth()->user());
    }

    public function logout()
    {
        auth()->logout();
        return response()->json(['message' => 'Successfully logged out']);
    }

    public function refresh()
    {
        return response()->json([
            'token' => JWTAuth::refresh(),
            'expires_in' => auth()->factory()->getTTL() * 60
        ]);
    }
}
```

### 4.4 Speaking Controller with Cloudinary

```php
// app/Http/Controllers/SpeakingController.php
<?php

namespace App\Http\Controllers;

use App\Models\SpeakingRecording;
use App\Models\TestAttempt;
use App\Services\CloudinaryService;
use Illuminate\Http\Request;

class SpeakingController extends Controller
{
    private $cloudinaryService;

    public function __construct(CloudinaryService $cloudinaryService)
    {
        $this->cloudinaryService = $cloudinaryService;
    }

    /**
     * Upload audio to Cloudinary
     */
    public function upload(Request $request, TestAttempt $testAttempt)
    {
        $request->validate([
            'audio' => 'required|file|mimes:webm,mp3,wav,m4a',
        ]);

        try {
            // Upload to Cloudinary
            $uploadResult = $this->cloudinaryService->uploadAudio(
                $request->file('audio'),
                'ielts/speaking/' . auth()->id()
            );

            // Save recording metadata
            $recording = SpeakingRecording::create([
                'test_attempt_id' => $testAttempt->id,
                'audio_url' => $uploadResult['secure_url'],
                'cloudinary_public_id' => $uploadResult['public_id'],
                'audio_duration_seconds' => $uploadResult['duration'] ?? null,
                'part' => $request->input('part', 1),
            ]);

            // Dispatch async job for speech-to-text
            ProcessSpeechToText::dispatch($recording);

            return response()->json([
                'message' => 'Audio uploaded successfully',
                'recording' => $recording,
                'audio_url' => $uploadResult['secure_url'],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to upload audio: ' . $e->getMessage()
            ], 400);
        }
    }

    /**
     * Analyze recording
     */
    public function analyze(Request $request, TestAttempt $testAttempt)
    {
        $request->validate([
            'audio_url' => 'required|url',
        ]);

        try {
            // Dispatch job to analyze audio
            AnalyzePronunciation::dispatch(
                $testAttempt,
                $request->audio_url
            );

            return response()->json([
                'message' => 'Analysis started, check back in a few moments'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to analyze audio'
            ], 400);
        }
    }

    /**
     * Get results
     */
    public function getResults(TestAttempt $testAttempt)
    {
        $recordings = $testAttempt->speakingRecordings()
            ->with('analysis')
            ->get();

        return response()->json([
            'recordings' => $recordings,
            'overall_score' => $testAttempt->speaking_score,
        ]);
    }
}
```

---

## 5. Database Design (MySQL)

### 5.1 MySQL Tables with Relationships

```sql
-- Users Table
CREATE TABLE users (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'instructor', 'admin') DEFAULT 'student',
    is_active BOOLEAN DEFAULT TRUE,
    profile_picture_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tests Table
CREATE TABLE tests (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    module ENUM('listening', 'reading', 'writing', 'speaking', 'full_mock') NOT NULL,
    difficulty ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
    duration_minutes INT NOT NULL,
    total_questions INT DEFAULT 0,
    is_published BOOLEAN DEFAULT FALSE,
    created_by BIGINT UNSIGNED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_module (module),
    INDEX idx_difficulty (difficulty)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Questions Table
CREATE TABLE questions (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    test_id BIGINT UNSIGNED NOT NULL,
    question_text LONGTEXT NOT NULL,
    question_type VARCHAR(50) NOT NULL,
    difficulty VARCHAR(50),
    order_sequence INT NOT NULL,
    option_a VARCHAR(500),
    option_b VARCHAR(500),
    option_c VARCHAR(500),
    option_d VARCHAR(500),
    correct_answer VARCHAR(50),
    explanation TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (test_id) REFERENCES tests(id) ON DELETE CASCADE,
    INDEX idx_test (test_id),
    INDEX idx_type (question_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Test Attempts Table
CREATE TABLE test_attempts (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    test_id BIGINT UNSIGNED NOT NULL,
    listening_score DECIMAL(3,1),
    reading_score DECIMAL(3,1),
    writing_score DECIMAL(3,1),
    speaking_score DECIMAL(3,1),
    overall_band DECIMAL(3,1),
    status ENUM('in_progress', 'submitted', 'graded') DEFAULT 'in_progress',
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (test_id) REFERENCES tests(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_created (created_at),
    INDEX idx_overall (overall_band)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Answers Table
CREATE TABLE answers (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    test_attempt_id BIGINT UNSIGNED NOT NULL,
    question_id BIGINT UNSIGNED NOT NULL,
    user_answer TEXT,
    is_correct BOOLEAN,
    points_earned INT DEFAULT 0,
    time_spent_seconds INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (test_attempt_id) REFERENCES test_attempts(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    INDEX idx_attempt (test_attempt_id),
    INDEX idx_question (question_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Speaking Recordings Table
CREATE TABLE speaking_recordings (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    test_attempt_id BIGINT UNSIGNED NOT NULL,
    part INT NOT NULL,
    audio_url VARCHAR(500) NOT NULL,
    cloudinary_public_id VARCHAR(255),
    audio_duration_seconds INT,
    transcription LONGTEXT,
    pronunciation_score DECIMAL(3,1),
    fluency_score DECIMAL(3,1),
    lexical_range_score DECIMAL(3,1),
    grammar_accuracy_score DECIMAL(3,1),
    overall_speaking_score DECIMAL(3,1),
    feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (test_attempt_id) REFERENCES test_attempts(id) ON DELETE CASCADE,
    INDEX idx_attempt (test_attempt_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Writing Submissions Table
CREATE TABLE writing_submissions (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    test_attempt_id BIGINT UNSIGNED NOT NULL,
    task INT NOT NULL,
    content LONGTEXT NOT NULL,
    word_count INT,
    task_achievement_score DECIMAL(3,1),
    coherence_cohesion_score DECIMAL(3,1),
    lexical_range_score DECIMAL(3,1),
    grammatical_accuracy_score DECIMAL(3,1),
    overall_writing_score DECIMAL(3,1),
    feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (test_attempt_id) REFERENCES test_attempts(id) ON DELETE CASCADE,
    INDEX idx_attempt (test_attempt_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Subscriptions Table
CREATE TABLE subscriptions (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    plan VARCHAR(50) NOT NULL,
    stripe_subscription_id VARCHAR(255),
    status ENUM('active', 'cancelled', 'expired') DEFAULT 'active',
    started_at TIMESTAMP,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_status (status),
    INDEX idx_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Payments Table
CREATE TABLE payments (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    subscription_id BIGINT UNSIGNED,
    amount_cents INT NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method VARCHAR(50),
    stripe_charge_id VARCHAR(255) UNIQUE,
    status ENUM('pending', 'succeeded', 'failed', 'refunded') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (subscription_id) REFERENCES subscriptions(id),
    INDEX idx_user (user_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Performance Metrics Table
CREATE TABLE performance_metrics (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT UNSIGNED UNIQUE NOT NULL,
    listening_avg DECIMAL(3,1) DEFAULT 0,
    reading_avg DECIMAL(3,1) DEFAULT 0,
    writing_avg DECIMAL(3,1) DEFAULT 0,
    speaking_avg DECIMAL(3,1) DEFAULT 0,
    overall_avg DECIMAL(3,1) DEFAULT 0,
    total_tests_taken INT DEFAULT 0,
    highest_overall_band DECIMAL(3,1),
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 5.2 Eloquent Models

```php
// app/Models/User.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Laravel\Sanctum\HasApiTokens;

class User extends Model
{
    use HasApiTokens;

    protected $fillable = ['name', 'email', 'password', 'role'];
    protected $hidden = ['password'];

    // Relationships
    public function testAttempts()
    {
        return $this->hasMany(TestAttempt::class);
    }

    public function subscription()
    {
        return $this->hasOne(Subscription::class);
    }

    public function performanceMetrics()
    {
        return $this->hasOne(PerformanceMetric::class);
    }

    // Methods
    public function hasActiveSubscription()
    {
        return $this->subscription()
            ->where('status', 'active')
            ->where('expires_at', '>', now())
            ->exists();
    }
}

// app/Models/TestAttempt.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TestAttempt extends Model
{
    protected $fillable = [
        'user_id',
        'test_id',
        'listening_score',
        'reading_score',
        'writing_score',
        'speaking_score',
        'overall_band',
        'status',
        'started_at',
        'completed_at',
    ];

    protected $casts = [
        'listening_score' => 'float',
        'reading_score' => 'float',
        'writing_score' => 'float',
        'speaking_score' => 'float',
        'overall_band' => 'float',
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function test()
    {
        return $this->belongsTo(Test::class);
    }

    public function answers()
    {
        return $this->hasMany(Answer::class);
    }

    public function speakingRecordings()
    {
        return $this->hasMany(SpeakingRecording::class);
    }

    public function writingSubmission()
    {
        return $this->hasOne(WritingSubmission::class);
    }
}
```

---

## 6. Cloudinary Integration

### 6.1 Cloudinary Service

```php
// app/Services/CloudinaryService.php
<?php

namespace App\Services;

use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;

class CloudinaryService
{
    /**
     * Upload audio file to Cloudinary
     */
    public function uploadAudio($file, $folder = 'ielts/audio')
    {
        return Cloudinary::upload(
            $file->getRealPath(),
            [
                'folder' => $folder,
                'resource_type' => 'auto',
                'media_metadata' => true,
                'format' => 'mp3',
                'quality' => 'auto',
            ]
        )->getSecureUrl();
    }

    /**
     * Upload image to Cloudinary
     */
    public function uploadImage($file, $folder = 'ielts/images')
    {
        return Cloudinary::upload(
            $file->getRealPath(),
            [
                'folder' => $folder,
                'resource_type' => 'image',
                'width' => 1200,
                'height' => 800,
                'crop' => 'fill',
            ]
        )->getSecureUrl();
    }

    /**
     * Optimize audio URL
     */
    public function optimizeAudioUrl($publicId)
    {
        return Cloudinary::url($publicId, [
            'resource_type' => 'video',
            'flags' => 'immutable_cache',
        ]);
    }

    /**
     * Get media metadata
     */
    public function getMediaMetadata($publicId)
    {
        return Cloudinary::api()->resource(
            $publicId,
            ['resource_type' => 'auto']
        );
    }

    /**
     * Delete file from Cloudinary
     */
    public function deleteFile($publicId)
    {
        return Cloudinary::destroy($publicId, [
            'resource_type' => 'auto'
        ]);
    }
}
```

### 6.2 Configuration

```php
// config/cloudinary.php
<?php

return [
    'cloud_name' => env('CLOUDINARY_CLOUD_NAME'),
    'api_key' => env('CLOUDINARY_API_KEY'),
    'api_secret' => env('CLOUDINARY_API_SECRET'),
];

// .env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 6.3 Frontend Cloudinary Upload

```javascript
// src/services/cloudinaryService.js
export const uploadToCloudinary = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', process.env.REACT_APP_CLOUDINARY_PRESET);

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.REACT_APP_CLOUDINARY_NAME}/auto/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    const data = await response.json();
    return {
      url: data.secure_url,
      publicId: data.public_id,
      type: data.resource_type,
    };
  } catch (error) {
    throw new Error('Upload failed: ' + error.message);
  }
};

// src/components/AudioUploader.jsx
import React, { useState } from 'react';
import { uploadToCloudinary } from '../services/cloudinaryService';

export default function AudioUploader({ onUploadComplete }) {
  const [uploading, setUploading] = useState(false);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await uploadToCloudinary(file);
      onUploadComplete(result);
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-6 border-2 border-dashed border-blue-300 rounded-lg">
      <input
        type="file"
        accept="audio/*"
        onChange={handleFileSelect}
        disabled={uploading}
        className="hidden"
        id="audio-upload"
      />
      <label htmlFor="audio-upload" className="cursor-pointer">
        <div className="text-center">
          {uploading ? (
            <p className="text-blue-600">Uploading...</p>
          ) : (
            <>
              <p className="text-gray-600">Click to upload audio</p>
              <p className="text-sm text-gray-500">WebM, MP3, WAV</p>
            </>
          )}
        </div>
      </label>
    </div>
  );
}
```

---

## 7. API Specifications

### 7.1 REST API Endpoints

```
# Authentication
POST   /api/auth/register        - Register new user
POST   /api/auth/login           - Login user
POST   /api/auth/logout          - Logout user
GET    /api/auth/me              - Get current user
POST   /api/auth/refresh         - Refresh JWT token

# Tests
GET    /api/tests                - List all tests
GET    /api/tests/{id}           - Get test details
POST   /api/tests/{id}/start     - Start test attempt
GET    /api/tests/{id}/questions - Get test questions
POST   /api/tests/{id}/submit    - Submit test

# Speaking
POST   /api/speaking/{attemptId}/upload  - Upload audio
POST   /api/speaking/{attemptId}/analyze - Analyze audio
GET    /api/speaking/{attemptId}/results - Get results

# Writing
POST   /api/writing/{attemptId}/submit   - Submit essay
POST   /api/writing/{attemptId}/feedback - Get feedback

# Dashboard
GET    /api/dashboard            - Get dashboard data
GET    /api/dashboard/analytics  - Get analytics
GET    /api/dashboard/weak-areas - Get weak areas

# Subscriptions
GET    /api/subscriptions        - Get subscription status
POST   /api/subscriptions/upgrade - Upgrade plan
POST   /api/subscriptions/cancel - Cancel subscription
```

### 7.2 Response Format

```json
// Success Response
{
  "success": true,
  "data": {},
  "message": "Operation successful"
}

// Error Response
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}

// Paginated Response
{
  "success": true,
  "data": [],
  "pagination": {
    "total": 100,
    "per_page": 10,
    "current_page": 1,
    "last_page": 10
  }
}
```

---

## Development Workflow

### Setup Commands

```bash
# Frontend Setup
npm create-react-app frontend
cd frontend
npm install axios redux react-redux tailwindcss socket.io-client

# Backend Setup
composer create-project laravel/laravel backend
cd backend
composer require tymon/jwt-auth
composer require cloudinary-labs/cloudinary-laravel
composer require stripe/stripe-php

# Database Setup
mysql -u root -p
CREATE DATABASE ielts_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Run Migrations
php artisan migrate
```

### Development Servers

```bash
# Frontend (React)
npm start  # Runs on http://localhost:3000

# Backend (Laravel)
php artisan serve  # Runs on http://localhost:8000

# Database
mysql -u root -p ielts_db

# Redis (for caching/queues)
redis-cli

# Queue Worker
php artisan queue:work
```

---

**End of Updated Architecture Documentation**
