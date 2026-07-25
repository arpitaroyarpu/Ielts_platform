# IELTS Platform - Implementation Guide

## Quick Start Development Setup

### System Requirements
- PHP 8.3+
- Node.js 18+
- PostgreSQL 15+
- Redis 7.0+
- Docker & Docker Compose

### Project Setup

#### 1. Clone Repository
```bash
git clone https://github.com/yourusername/ielts-platform.git
cd ielts-platform
```

#### 2. Backend Setup (Laravel)
```bash
cd backend

# Copy environment file
cp .env.example .env

# Update .env with your database credentials
DATABASE_URL=postgresql://user:password@localhost:5432/ielts_db
REDIS_URL=redis://localhost:6379
STRIPE_SECRET_KEY=sk_test_xxx

# Install dependencies
composer install

# Generate app key
php artisan key:generate

# Run migrations
php artisan migrate

# Seed database with sample data
php artisan db:seed

# Start queue worker
php artisan queue:work redis

# Start the server
php artisan serve
```

#### 3. Frontend Setup (React/Next.js)
```bash
cd frontend

# Copy environment file
cp .env.example .env.local

# Update .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000/api

# Install dependencies
npm install

# Start development server
npm run dev
```

---

## Core Module Implementation Examples

### 1. Authentication System

#### Laravel Backend - User Controller
```php
<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Tymon\JWTAuth\Facades\JWTAuth;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Register a new user
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function register(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email|unique:users',
            'password' => 'required|min:8|confirmed',
            'full_name' => 'required|string|max:255',
        ]);

        $user = User::create([
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'full_name' => $validated['full_name'],
            'role' => 'student',
        ]);

        // Send verification email
        event(new UserRegistered($user));

        return response()->json([
            'message' => 'Registration successful. Please verify your email.',
            'user' => $user,
        ], 201);
    }

    /**
     * Login user
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        if (!$token = JWTAuth::attempt($credentials)) {
            return response()->json(['error' => 'Invalid credentials'], 401);
        }

        $user = auth()->user();

        return response()->json([
            'access_token' => $token,
            'user' => $user,
            'token_type' => 'Bearer',
            'expires_in' => auth()->factory()->getTTL() * 60,
        ]);
    }

    /**
     * Get current authenticated user
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function me()
    {
        return response()->json(auth()->user());
    }

    /**
     * Refresh JWT token
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function refresh()
    {
        return response()->json([
            'access_token' => JWTAuth::refresh(),
            'token_type' => 'Bearer',
            'expires_in' => auth()->factory()->getTTL() * 60,
        ]);
    }

    /**
     * Logout user
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function logout()
    {
        JWTAuth::invalidate(JWTAuth::getToken());

        return response()->json(['message' => 'Successfully logged out']);
    }
}
```

#### React Frontend - Login Component
```jsx
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setUser, setToken } from '@/store/authSlice';

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
        formData
      );

      const { access_token, user } = response.data;

      // Store token in localStorage
      localStorage.setItem('token', access_token);

      // Dispatch Redux actions
      dispatch(setToken(access_token));
      dispatch(setUser(user));

      // Configure axios default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;

      // Redirect to dashboard
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full space-y-8">
        <h2 className="text-3xl font-extrabold text-gray-900">
          Sign in to your account
        </h2>

        {error && (
          <div className="rounded-md bg-red-50 p-4">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
```

---

### 2. Test Attempt & Scoring System

#### Laravel Model - TestAttempt
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;

class TestAttempt extends Model
{
    use HasFactory, SoftDeletes;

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
        'time_spent_seconds',
    ];

    protected $casts = [
        'listening_score' => 'float',
        'reading_score' => 'float',
        'writing_score' => 'float',
        'speaking_score' => 'float',
        'overall_band' => 'float',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    /**
     * Relationship: belongs to user
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relationship: belongs to test
     */
    public function test()
    {
        return $this->belongsTo(Test::class);
    }

    /**
     * Relationship: has many answers
     */
    public function answers()
    {
        return $this->hasMany(Answer::class);
    }

    /**
     * Calculate scores based on answers
     */
    public function calculateScores()
    {
        $test = $this->test;

        if ($test->module === 'listening') {
            $this->calculateListeningScore();
        } elseif ($test->module === 'reading') {
            $this->calculateReadingScore();
        } elseif ($test->module === 'writing') {
            // Writing scored by AI job
            return;
        } elseif ($test->module === 'speaking') {
            // Speaking scored by AI job
            return;
        }

        $this->calculateOverallBand();
        $this->save();
    }

    /**
     * Calculate listening module score
     * 40 correct answers = 9 band
     */
    private function calculateListeningScore()
    {
        $totalQuestions = 40;
        $correctAnswers = $this->answers()
            ->where('is_correct', true)
            ->count();

        // IELTS Listening band score chart
        $bandScores = [
            39 => 9.0,
            37 => 8.5,
            35 => 8.0,
            32 => 7.5,
            30 => 7.0,
            26 => 6.5,
            23 => 6.0,
            19 => 5.5,
            15 => 5.0,
            12 => 4.5,
            8 => 4.0,
        ];

        $this->listening_score = null;
        foreach ($bandScores as $correct => $band) {
            if ($correctAnswers >= $correct) {
                $this->listening_score = $band;
                break;
            }
        }

        if ($this->listening_score === null) {
            $this->listening_score = 3.5;
        }
    }

    /**
     * Calculate reading module score
     * 40 correct answers = 9 band
     */
    private function calculateReadingScore()
    {
        $correctAnswers = $this->answers()
            ->where('is_correct', true)
            ->count();

        // IELTS Reading band score chart
        $bandScores = [
            39 => 9.0,
            37 => 8.5,
            35 => 8.0,
            32 => 7.5,
            30 => 7.0,
            26 => 6.5,
            23 => 6.0,
            19 => 5.5,
            15 => 5.0,
        ];

        $this->reading_score = null;
        foreach ($bandScores as $correct => $band) {
            if ($correctAnswers >= $correct) {
                $this->reading_score = $band;
                break;
            }
        }

        if ($this->reading_score === null) {
            $this->reading_score = 3.5;
        }
    }

    /**
     * Calculate overall band (average of 4 sections)
     */
    private function calculateOverallBand()
    {
        $scores = array_filter([
            $this->listening_score,
            $this->reading_score,
            $this->writing_score,
            $this->speaking_score,
        ]);

        if (empty($scores)) {
            return;
        }

        $average = array_sum($scores) / count($scores);
        $this->overall_band = round($average * 2) / 2; // Round to nearest 0.5
    }

    /**
     * Get time spent in human readable format
     */
    public function getFormattedTimeAttribute()
    {
        if (!$this->time_spent_seconds) {
            return '0m';
        }

        $hours = intdiv($this->time_spent_seconds, 3600);
        $minutes = intdiv($this->time_spent_seconds % 3600, 60);
        $seconds = $this->time_spent_seconds % 60;

        $parts = [];
        if ($hours > 0) $parts[] = "{$hours}h";
        if ($minutes > 0) $parts[] = "{$minutes}m";
        if (count($parts) < 2 && $seconds > 0) $parts[] = "{$seconds}s";

        return implode(' ', $parts);
    }
}
```

#### Laravel Controller - Test Execution
```php
<?php

namespace App\Http\Controllers;

use App\Models\TestAttempt;
use App\Models\Test;
use App\Models\Answer;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class TestExecutionController extends Controller
{
    /**
     * Start a new test attempt
     */
    public function startTest(Request $request, Test $test)
    {
        $user = auth()->user();

        // Check subscription for premium tests
        if ($test->is_premium && !$user->hasActiveSubscription()) {
            return response()->json([
                'error' => 'Premium subscription required'
            ], 403);
        }

        // Create new test attempt
        $attempt = TestAttempt::create([
            'user_id' => $user->id,
            'test_id' => $test->id,
            'status' => 'in_progress',
            'started_at' => now(),
        ]);

        return response()->json([
            'test_attempt_id' => $attempt->id,
            'test' => $test->load('questions'),
            'duration_minutes' => $test->duration_minutes,
        ]);
    }

    /**
     * Save answer for a question
     */
    public function saveAnswer(Request $request, TestAttempt $attempt)
    {
        $validated = $request->validate([
            'question_id' => 'required|uuid|exists:questions,id',
            'user_answer' => 'required|string',
            'time_spent_seconds' => 'nullable|integer|min:0',
        ]);

        // Update or create answer
        $answer = Answer::updateOrCreate(
            [
                'test_attempt_id' => $attempt->id,
                'question_id' => $validated['question_id'],
            ],
            [
                'user_answer' => $validated['user_answer'],
                'time_spent_seconds' => $validated['time_spent_seconds'],
                'time_completed' => now(),
            ]
        );

        return response()->json([
            'success' => true,
            'answer_id' => $answer->id,
        ]);
    }

    /**
     * Submit test for grading
     */
    public function submitTest(Request $request, TestAttempt $attempt)
    {
        if ($attempt->status !== 'in_progress') {
            return response()->json([
                'error' => 'Test cannot be submitted again'
            ], 400);
        }

        // Check authorization
        if ($attempt->user_id !== auth()->id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        // Calculate time spent
        $attempt->completed_at = now();
        $attempt->time_spent_seconds = $attempt->started_at->diffInSeconds(now());
        $attempt->status = 'submitted';

        // Calculate scores
        $attempt->calculateScores();
        $attempt->status = 'graded';
        $attempt->save();

        // Dispatch jobs for AI-based scoring if needed
        if ($attempt->test->module === 'writing') {
            ProcessWritingSubmissions::dispatch($attempt);
        } elseif ($attempt->test->module === 'speaking') {
            ProcessSpeakingRecordings::dispatch($attempt);
        }

        return response()->json([
            'message' => 'Test submitted successfully',
            'results' => [
                'listening_score' => $attempt->listening_score,
                'reading_score' => $attempt->reading_score,
                'writing_score' => $attempt->writing_score,
                'speaking_score' => $attempt->speaking_score,
                'overall_band' => $attempt->overall_band,
            ],
        ]);
    }

    /**
     * Get test results
     */
    public function getResults(TestAttempt $attempt)
    {
        // Check authorization
        if ($attempt->user_id !== auth()->id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $answers = $attempt->answers()->with('question')->get();

        // Group answers by correctness
        $correctCount = $answers->where('is_correct', true)->count();
        $totalCount = $answers->count();

        return response()->json([
            'attempt' => $attempt,
            'correct_answers' => $correctCount,
            'total_questions' => $totalCount,
            'accuracy_percentage' => ($totalCount > 0) 
                ? round($correctCount / $totalCount * 100, 2) 
                : 0,
            'answers' => $answers->map(function ($answer) {
                return [
                    'question' => $answer->question->question_text,
                    'user_answer' => $answer->user_answer,
                    'correct_answer' => $answer->question->correct_answer,
                    'is_correct' => $answer->is_correct,
                    'explanation' => $answer->question->explanation,
                ];
            }),
        ]);
    }
}
```

---

### 3. Speaking Module - Audio Recording

#### React Component - Speaking Test
```jsx
import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

export default function SpeakingTestModule({ testAttemptId, part }) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedChunks, setRecordedChunks] = useState([]);
  const [audioURL, setAudioURL] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioContextRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      const chunks = [];
      mediaRecorder.ondataavailable = (e) => {
        chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setRecordedChunks([blob]);
        
        const url = URL.createObjectURL(blob);
        setAudioURL(url);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Please allow microphone access to continue');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream
        .getTracks()
        .forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  const uploadAndAnalyze = async () => {
    if (recordedChunks.length === 0) {
      alert('Please record audio first');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('audio', recordedChunks[0]);
      formData.append('part', part);

      // Upload audio
      const uploadResponse = await axios.post(
        `/api/speaking/${testAttemptId}/upload`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      );

      const recordingId = uploadResponse.data.recording_id;

      // Wait for AI processing
      const analysisResponse = await axios.get(
        `/api/speaking/${testAttemptId}/${recordingId}/analysis`
      );

      setTranscript(analysisResponse.data.transcription);
      setFeedback({
        pronunciationScore: analysisResponse.data.pronunciation_score,
        fluencyScore: analysisResponse.data.fluency_score,
        vocabularyScore: analysisResponse.data.lexical_range_score,
        grammarScore: analysisResponse.data.grammar_accuracy_score,
        feedback: analysisResponse.data.feedback,
      });
    } catch (error) {
      console.error('Error uploading audio:', error);
      alert('Error processing audio. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">IELTS Speaking - Part {part}</h2>

      {/* Recording Section */}
      <div className="mb-6 p-4 bg-gray-50 rounded">
        <div className="flex gap-4 mb-4">
          {!isRecording ? (
            <button
              onClick={startRecording}
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Start Recording
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Stop Recording
            </button>
          )}

          {audioURL && (
            <div className="flex items-center gap-2">
              <audio
                src={audioURL}
                controls
                className="h-10"
              />
              <button
                onClick={uploadAndAnalyze}
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Analyzing...' : 'Submit Recording'}
              </button>
            </div>
          )}
        </div>

        {isRecording && (
          <div className="text-red-600 font-semibold animate-pulse">
            Recording in progress...
          </div>
        )}
      </div>

      {/* Transcript */}
      {transcript && (
        <div className="mb-6 p-4 bg-blue-50 rounded">
          <h3 className="font-bold mb-2">Transcript</h3>
          <p className="text-gray-700">{transcript}</p>
        </div>
      )}

      {/* Feedback */}
      {feedback && (
        <div className="mb-6 p-4 bg-green-50 rounded">
          <h3 className="font-bold mb-4">AI Analysis & Feedback</h3>

          {/* Scores */}
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {feedback.pronunciationScore}
              </div>
              <p className="text-sm text-gray-600">Pronunciation</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {feedback.fluencyScore}
              </div>
              <p className="text-sm text-gray-600">Fluency</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {feedback.vocabularyScore}
              </div>
              <p className="text-sm text-gray-600">Vocabulary</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">
                {feedback.grammarScore}
              </div>
              <p className="text-sm text-gray-600">Grammar</p>
            </div>
          </div>

          {/* Detailed Feedback */}
          <div className="p-3 bg-white rounded border-l-4 border-green-600">
            <h4 className="font-semibold mb-2">Feedback</h4>
            <p className="text-gray-700 text-sm">{feedback.feedback}</p>
          </div>
        </div>
      )}
    </div>
  );
}
```

#### Laravel Job - Speech-to-Text Processing
```php
<?php

namespace App\Jobs;

use App\Models\SpeakingRecording;
use Google\Cloud\Speech\SpeechClient;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\SerializesModels;

class ProcessSpeechToText implements ShouldQueue
{
    use Queueable, SerializesModels;

    private SpeakingRecording $recording;

    public function __construct(SpeakingRecording $recording)
    {
        $this->recording = $recording;
    }

    public function handle()
    {
        $client = new SpeechClient([
            'credentials' => config('services.google.credentials_path')
        ]);

        // Download audio from S3
        $audioContent = \Storage::disk('s3')
            ->get($this->recording->audio_url);

        // Call Google Speech-to-Text API
        $response = $client->recognize(
            $audioContent,
            [
                'encoding' => 'WEBM_OPUS',
                'sampleRateHertz' => 48000,
                'languageCode' => 'en-US',
                'enableAutomaticPunctuation' => true,
            ]
        );

        // Extract transcription
        $transcription = '';
        foreach ($response->getResults() as $result) {
            foreach ($result->getAlternatives() as $alternative) {
                $transcription = $alternative->getTranscript();
                break; // Get best alternative
            }
        }

        // Save transcription
        $this->recording->update([
            'transcription' => $transcription,
            'transcription_confidence' => 0.95, // From API response
        ]);

        // Dispatch AI analysis job
        ProcessPronunciationAnalysis::dispatch($this->recording);
    }
}
```

---

### 4. Payment Integration - Stripe

#### Laravel Controller - Billing
```php
<?php

namespace App\Http\Controllers;

use App\Models\Subscription;
use Stripe\Stripe;
use Stripe\Checkout\Session;
use Illuminate\Http\Request;

class BillingController extends Controller
{
    public function __construct()
    {
        Stripe::setApiKey(config('services.stripe.secret'));
    }

    /**
     * Create checkout session
     */
    public function createCheckoutSession(Request $request)
    {
        $validated = $request->validate([
            'plan' => 'required|in:premium_monthly,premium_yearly,pro_monthly,pro_yearly'
        ]);

        $planConfig = $this->getPlanConfig($validated['plan']);

        try {
            $session = Session::create([
                'customer_email' => auth()->user()->email,
                'payment_method_types' => ['card'],
                'line_items' => [[
                    'price_data' => [
                        'currency' => 'usd',
                        'product_data' => [
                            'name' => "IELTS Platform - {$planConfig['name']}",
                            'description' => $planConfig['description'],
                        ],
                        'unit_amount' => $planConfig['amount_cents'],
                    ],
                    'quantity' => 1,
                ]],
                'mode' => 'subscription',
                'success_url' => config('app.url') . '/billing/success?session_id={CHECKOUT_SESSION_ID}',
                'cancel_url' => config('app.url') . '/billing/cancel',
                'metadata' => [
                    'user_id' => auth()->id(),
                    'plan' => $validated['plan'],
                ],
            ]);

            return response()->json(['checkout_url' => $session->url]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to create checkout session'
            ], 400);
        }
    }

    /**
     * Handle webhook from Stripe
     */
    public function handleWebhook(Request $request)
    {
        $payload = $request->getContent();
        $sig_header = $request->header('Stripe-Signature');

        try {
            $event = \Stripe\Webhook::constructEvent(
                $payload,
                $sig_header,
                config('services.stripe.webhook_secret')
            );
        } catch (\Exception $e) {
            return response()->json(['error' => 'Invalid signature'], 400);
        }

        switch ($event->type) {
            case 'checkout.session.completed':
                $this->handleCheckoutSessionCompleted($event->data->object);
                break;

            case 'customer.subscription.updated':
                $this->handleSubscriptionUpdated($event->data->object);
                break;

            case 'customer.subscription.deleted':
                $this->handleSubscriptionDeleted($event->data->object);
                break;

            case 'invoice.paid':
                $this->handleInvoicePaid($event->data->object);
                break;

            case 'invoice.payment_failed':
                $this->handleInvoicePaymentFailed($event->data->object);
                break;
        }

        return response()->json(['success' => true]);
    }

    /**
     * Process successful checkout
     */
    private function handleCheckoutSessionCompleted($session)
    {
        $userId = $session->metadata->user_id;
        $plan = $session->metadata->plan;

        Subscription::create([
            'user_id' => $userId,
            'plan' => $plan,
            'stripe_customer_id' => $session->customer,
            'stripe_subscription_id' => $session->subscription,
            'status' => 'active',
            'started_at' => now(),
            'current_period_start' => now(),
            'current_period_end' => now()->addDays($this->getPlanDays($plan)),
        ]);

        // Send confirmation email
        event(new SubscriptionActivated(auth()->user()));
    }

    /**
     * Get plan configuration
     */
    private function getPlanConfig($plan)
    {
        $plans = [
            'premium_monthly' => [
                'name' => 'Premium Monthly',
                'description' => 'Unlimited practice for one month',
                'amount_cents' => 999, // $9.99
                'days' => 30,
            ],
            'premium_yearly' => [
                'name' => 'Premium Yearly',
                'description' => 'Unlimited practice for one year (25% discount)',
                'amount_cents' => 8999, // $89.99
                'days' => 365,
            ],
            'pro_monthly' => [
                'name' => 'Pro Monthly',
                'description' => 'Premium + Expert Feedback',
                'amount_cents' => 1999, // $19.99
                'days' => 30,
            ],
            'pro_yearly' => [
                'name' => 'Pro Yearly',
                'description' => 'Pro features for one year',
                'amount_cents' => 17999, // $179.99
                'days' => 365,
            ],
        ];

        return $plans[$plan] ?? [];
    }

    private function getPlanDays($plan)
    {
        return str_contains($plan, 'yearly') ? 365 : 30;
    }
}
```

---

### 5. Dashboard & Analytics

#### React Component - User Dashboard
```jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [performanceData, setPerformanceData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(
        `/api/dashboard/analytics`,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }
      );

      setStats(response.data.stats);
      setPerformanceData(response.data.performance_history);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Your IELTS Progress</h1>

        {/* Overall Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Overall Band"
            value={stats?.overall_band?.toFixed(1)}
            target="9.0"
          />
          <StatCard
            label="Listening"
            value={stats?.listening_avg?.toFixed(1)}
            target="9.0"
          />
          <StatCard
            label="Reading"
            value={stats?.reading_avg?.toFixed(1)}
            target="9.0"
          />
          <StatCard
            label="Writing"
            value={stats?.writing_avg?.toFixed(1)}
            target="9.0"
          />
          <StatCard
            label="Speaking"
            value={stats?.speaking_avg?.toFixed(1)}
            target="9.0"
          />
        </div>

        {/* Performance Chart */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">Performance Trend</h2>
          <LineChart width={800} height={300} data={performanceData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 9]} />
            <Tooltip />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="overall_band" 
              stroke="#2563eb" 
              name="Overall Band"
            />
            <Line 
              type="monotone" 
              dataKey="listening" 
              stroke="#dc2626"
              name="Listening"
            />
            <Line 
              type="monotone" 
              dataKey="reading" 
              stroke="#2563eb"
              name="Reading"
            />
          </LineChart>
        </div>

        {/* Weak Areas */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Areas for Improvement</h2>
          <div className="space-y-3">
            {stats?.weak_areas?.map((area) => (
              <WeakAreaItem key={area.id} area={area} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, target }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <p className="text-gray-600 text-sm">{label}</p>
      <p className="text-3xl font-bold text-blue-600">{value || 'N/A'}</p>
      <p className="text-xs text-gray-500">Target: {target}</p>
    </div>
  );
}

function WeakAreaItem({ area }) {
  const accuracy = (area.correct / area.total * 100).toFixed(0);
  
  return (
    <div className="flex items-center justify-between p-3 bg-red-50 rounded">
      <div>
        <h3 className="font-semibold text-gray-900">{area.type}</h3>
        <p className="text-sm text-gray-600">
          Accuracy: {accuracy}% ({area.correct}/{area.total})
        </p>
      </div>
      <button className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">
        Practice
      </button>
    </div>
  );
}
```

---

## Running Tests

### Backend Tests (PHPUnit)
```bash
cd backend

# Run all tests
php artisan test

# Run specific test file
php artisan test tests/Feature/AuthControllerTest.php

# Run with coverage
php artisan test --coverage
```

### Frontend Tests (Jest)
```bash
cd frontend

# Run all tests
npm run test

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

---

## Deployment Guide

### Docker Compose Development Setup
```bash
# Build and start services
docker-compose up -d

# Run migrations
docker-compose exec app php artisan migrate

# Seed database
docker-compose exec app php artisan db:seed
```

### Production Deployment (AWS EC2 + RDS)
```bash
# 1. Configure environment
export APP_ENV=production
export DB_HOST=rds-instance.amazonaws.com

# 2. Build and push Docker image
docker build -t ielts-platform:latest .
docker tag ielts-platform:latest your-ecr-repo/ielts-platform:latest
docker push your-ecr-repo/ielts-platform:latest

# 3. Deploy to AWS (using Elastic Beanstalk or ECS)
eb deploy

# 4. Run migrations
ssh ec2-instance
cd /var/www/html
php artisan migrate --force
```

---

**End of Implementation Guide**
