# IELTS Platform - ER Diagram & Database Schema

## Entity-Relationship Diagram (ERD)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          DATABASE SCHEMA - IELTS PLATFORM                    │
└─────────────────────────────────────────────────────────────────────────────┘

                              ┌──────────────┐
                              │    USERS     │
                              ├──────────────┤
                              │ id (PK)      │
                              │ email        │◄─────────┐
                              │ password     │           │
                              │ full_name    │           │
                              │ role         │           │
                              │ is_active    │           │
                              │ created_at   │           │
                              └──────────────┘           │
                                    │                    │
                   ┌────────────────┼────────────────┬──┘
                   │                │                │
                   ▼                ▼                ▼
            ┌──────────────┐  ┌───────────────┐  ┌─────────────┐
            │SUBSCRIPTIONS │  │ PERFORMANCE   │  │  PAYMENTS   │
            ├──────────────┤  │  METRICS      │  ├─────────────┤
            │ id (PK)      │  ├───────────────┤  │ id (PK)     │
            │ user_id (FK) │  │ id (PK)       │  │ user_id(FK) │
            │ plan         │  │ user_id (FK)  │  │ amount      │
            │ status       │  │ listening_avg │  │ status      │
            │ expires_at   │  │ reading_avg   │  │ created_at  │
            └──────────────┘  │ writing_avg   │  └─────────────┘
                              │ speaking_avg  │
                              │ overall_avg   │
                              └───────────────┘
                                     
                              ┌──────────────┐
                              │    TESTS     │
                              ├──────────────┤
                              │ id (PK)      │
                              │ title        │
                              │ module       │
                              │ difficulty   │
                              │ duration     │
                              │ created_by   │
                              └──────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
                    ▼               ▼               ▼
            ┌──────────────┐ ┌────────────────┐  ┌──────────────┐
            │ QUESTIONS    │ │ TEST_ATTEMPTS  │  │   ANSWERS    │
            ├──────────────┤ ├────────────────┤  ├──────────────┤
            │ id (PK)      │ │ id (PK)        │  │ id (PK)      │
            │ test_id (FK) │ │ user_id (FK)   │  │ attempt_id(FK)
            │ text         │ │ test_id (FK)   │  │ question_id(FK)
            │ type         │ │ listening_score│  │ user_answer  │
            │ difficulty   │ │ reading_score  │  │ is_correct   │
            │ explanation  │ │ writing_score  │  │ points_earned│
            └──────────────┘ │ speaking_score │  │ time_spent   │
                              │ overall_band   │  └──────────────┘
                              │ status         │
                              │ completed_at   │
                              └────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
                    ▼                               ▼
        ┌──────────────────────────┐    ┌──────────────────────────┐
        │ SPEAKING_RECORDINGS      │    │ WRITING_SUBMISSIONS      │
        ├──────────────────────────┤    ├──────────────────────────┤
        │ id (PK)                  │    │ id (PK)                  │
        │ attempt_id (FK)          │    │ attempt_id (FK)          │
        │ part (1, 2, 3)           │    │ task (1, 2)              │
        │ audio_url                │    │ content                  │
        │ audio_duration           │    │ word_count               │
        │ transcription            │    │ task_completion_score    │
        │ pronunciation_score      │    │ coherence_score          │
        │ fluency_score            │    │ lexical_range_score      │
        │ lexical_range_score      │    │ grammar_score            │
        │ grammar_score            │    │ feedback                 │
        └──────────────────────────┘    └──────────────────────────┘
```

## Detailed Table Schemas

### 1. USERS Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone_number VARCHAR(20),
  date_of_birth DATE,
  country VARCHAR(100),
  role ENUM('student', 'instructor', 'admin') NOT NULL DEFAULT 'student',
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_email_verified BOOLEAN NOT NULL DEFAULT false,
  profile_picture_url VARCHAR(500),
  bio TEXT,
  last_login_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,
  
  -- Indexes for common queries
  CREATE INDEX idx_users_email ON users(email);
  CREATE INDEX idx_users_role ON users(role);
  CREATE INDEX idx_users_created_at ON users(created_at DESC);
  CREATE INDEX idx_users_is_active ON users(is_active);
);
```

**Constraints:**
- email: UNIQUE, NOT NULL (unique per user)
- password: Stored as bcrypt hash (60 characters)
- role: Default 'student'

---

### 2. SUBSCRIPTIONS Table
```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan VARCHAR(50) NOT NULL,
    -- Allowed values: 'free', 'premium_monthly', 'premium_yearly', 'pro_monthly', 'pro_yearly'
  stripe_customer_id VARCHAR(255),
  stripe_subscription_id VARCHAR(255) UNIQUE,
  status VARCHAR(50) NOT NULL DEFAULT 'active',
    -- Allowed values: 'active', 'cancelled', 'expired', 'paused'
  current_period_start TIMESTAMP,
  current_period_end TIMESTAMP,
  trial_end_date TIMESTAMP,
  auto_renew BOOLEAN DEFAULT true,
  cancelled_at TIMESTAMP,
  cancellation_reason TEXT,
  started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
  CREATE INDEX idx_subscriptions_status ON subscriptions(status);
  CREATE INDEX idx_subscriptions_expires_at ON subscriptions(expires_at);
  CREATE INDEX idx_subscriptions_stripe_id ON subscriptions(stripe_subscription_id);
);
```

**Pricing Mapping:**
- free: $0 (default for new users)
- premium_monthly: $9.99/month
- premium_yearly: $89.99/year
- pro_monthly: $19.99/month
- pro_yearly: $179.99/year

---

### 3. TESTS Table
```sql
CREATE TABLE tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  module VARCHAR(50) NOT NULL,
    -- Allowed values: 'listening', 'reading', 'writing', 'speaking', 'full_mock'
  difficulty VARCHAR(50) NOT NULL DEFAULT 'medium',
    -- Allowed values: 'easy', 'medium', 'hard'
  duration_minutes INT NOT NULL,
  passing_score INT DEFAULT 0,
  total_questions INT DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT false,
  is_premium BOOLEAN NOT NULL DEFAULT false,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  tags VARCHAR(255),
  version INT DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,
  
  CREATE INDEX idx_tests_module ON tests(module);
  CREATE INDEX idx_tests_difficulty ON tests(difficulty);
  CREATE INDEX idx_tests_created_by ON tests(created_by);
  CREATE INDEX idx_tests_is_published ON tests(is_published);
);
```

---

### 4. QUESTIONS Table
```sql
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type VARCHAR(50) NOT NULL,
    -- Listening: 'mcq', 'fill_blank', 'matching', 'short_answer'
    -- Reading: 'mcq', 'true_false', 'matching', 'heading_match'
    -- Writing: 'task_1', 'task_2'
    -- Speaking: 'prompt'
  difficulty VARCHAR(50) DEFAULT 'medium',
  order_sequence INT NOT NULL,
  marks INT DEFAULT 1,
  
  -- Content related fields
  content_text TEXT,
  content_audio_url VARCHAR(500),
  content_image_url VARCHAR(500),
  
  -- For multiple choice
  option_a VARCHAR(500),
  option_b VARCHAR(500),
  option_c VARCHAR(500),
  option_d VARCHAR(500),
  correct_answer VARCHAR(50),
  
  -- For fill blank
  blank_count INT,
  expected_answers TEXT, -- JSON array of acceptable answers
  
  -- Metadata
  explanation TEXT,
  explanation_video_url VARCHAR(500),
  is_active BOOLEAN DEFAULT true,
  version INT DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CREATE INDEX idx_questions_test_id ON questions(test_id);
  CREATE INDEX idx_questions_type ON questions(question_type);
  CREATE INDEX idx_questions_difficulty ON questions(difficulty);
);
```

---

### 5. TEST_ATTEMPTS Table
```sql
CREATE TABLE test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_id UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  
  -- Section scores (0-9 IELTS band score)
  listening_score DECIMAL(3,1),
  reading_score DECIMAL(3,1),
  writing_score DECIMAL(3,1),
  speaking_score DECIMAL(3,1),
  overall_band DECIMAL(3,1),
  
  -- Timing
  started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  time_spent_seconds INT,
  
  -- Status tracking
  status VARCHAR(50) NOT NULL DEFAULT 'in_progress',
    -- Allowed values: 'in_progress', 'submitted', 'graded', 'abandoned'
  is_practice BOOLEAN DEFAULT true,
  is_timed BOOLEAN DEFAULT true,
  
  -- Additional metadata
  device VARCHAR(50),
  browser VARCHAR(50),
  ip_address VARCHAR(45),
  user_agent TEXT,
  
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CREATE INDEX idx_attempts_user_id ON test_attempts(user_id);
  CREATE INDEX idx_attempts_test_id ON test_attempts(test_id);
  CREATE INDEX idx_attempts_created_at ON test_attempts(created_at DESC);
  CREATE INDEX idx_attempts_overall_band ON test_attempts(overall_band);
  CREATE INDEX idx_attempts_status ON test_attempts(status);
  CREATE COMPOSITE INDEX idx_attempts_user_created 
    ON test_attempts(user_id, created_at DESC);
);
```

---

### 6. ANSWERS Table
```sql
CREATE TABLE answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_attempt_id UUID NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  
  -- Answer data
  user_answer TEXT NOT NULL,
  user_answer_confidence INT, -- 1-5 scale
  
  -- Grading
  is_correct BOOLEAN,
  points_earned INT DEFAULT 0,
  points_possible INT DEFAULT 1,
  explanation_shown BOOLEAN DEFAULT false,
  
  -- Timing
  time_started TIMESTAMP,
  time_completed TIMESTAMP,
  time_spent_seconds INT,
  
  -- Metadata
  is_flagged BOOLEAN DEFAULT false, -- User marked for review
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CREATE INDEX idx_answers_attempt_id ON answers(test_attempt_id);
  CREATE INDEX idx_answers_question_id ON answers(question_id);
  CREATE INDEX idx_answers_is_correct ON answers(is_correct);
  CREATE COMPOSITE INDEX idx_answers_attempt_question 
    ON answers(test_attempt_id, question_id);
);
```

---

### 7. SPEAKING_RECORDINGS Table
```sql
CREATE TABLE speaking_recordings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_attempt_id UUID NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
  
  -- Part of speaking test
  part INT NOT NULL, -- 1, 2, or 3
  prompt_text TEXT,
  prompt_image_url VARCHAR(500),
  
  -- Audio data
  audio_url VARCHAR(500) NOT NULL,
  audio_duration_seconds INT,
  audio_size_bytes INT,
  audio_format VARCHAR(20), -- webm, mp3, wav
  
  -- Transcription
  transcription TEXT,
  transcription_confidence DECIMAL(3,2),
  
  -- AI Analysis Scores (0-9 scale)
  pronunciation_score DECIMAL(3,1),
  fluency_score DECIMAL(3,1),
  lexical_range_score DECIMAL(3,1),
  grammar_accuracy_score DECIMAL(3,1),
  overall_speaking_score DECIMAL(3,1),
  
  -- Detailed feedback
  pronunciation_feedback TEXT,
  fluency_feedback TEXT,
  vocabulary_feedback TEXT,
  grammar_feedback TEXT,
  suggestions TEXT,
  
  -- Metadata
  is_submitted BOOLEAN DEFAULT false,
  is_reviewed BOOLEAN DEFAULT false,
  reviewed_by UUID REFERENCES users(id),
  reviewer_feedback TEXT,
  
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CREATE INDEX idx_recordings_attempt_id ON speaking_recordings(test_attempt_id);
  CREATE INDEX idx_recordings_part ON speaking_recordings(part);
  CREATE INDEX idx_recordings_is_submitted ON speaking_recordings(is_submitted);
);
```

---

### 8. WRITING_SUBMISSIONS Table
```sql
CREATE TABLE writing_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_attempt_id UUID NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
  
  -- Task details
  task INT NOT NULL, -- 1 or 2
  task_prompt TEXT,
  task_image_url VARCHAR(500),
  
  -- Submission
  content TEXT NOT NULL,
  word_count INT,
  character_count INT,
  
  -- AI Analysis Scores (0-9 IELTS scale)
  task_achievement_score DECIMAL(3,1),
  coherence_cohesion_score DECIMAL(3,1),
  lexical_range_score DECIMAL(3,1),
  grammatical_accuracy_score DECIMAL(3,1),
  overall_writing_score DECIMAL(3,1),
  
  -- Detailed Feedback
  task_feedback TEXT,
  structure_feedback TEXT,
  vocabulary_feedback TEXT,
  grammar_feedback TEXT,
  improvement_suggestions TEXT,
  
  -- Sample corrections
  sentence_corrections JSON, -- {original, corrected, explanation}
  
  -- Human review (optional)
  is_human_reviewed BOOLEAN DEFAULT false,
  reviewed_by UUID REFERENCES users(id),
  human_feedback TEXT,
  
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CREATE INDEX idx_writing_attempt_id ON writing_submissions(test_attempt_id);
  CREATE INDEX idx_writing_task ON writing_submissions(task);
  CREATE INDEX idx_writing_is_reviewed ON writing_submissions(is_human_reviewed);
);
```

---

### 9. PERFORMANCE_METRICS Table
```sql
CREATE TABLE performance_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  
  -- Average scores
  listening_avg DECIMAL(3,1) DEFAULT 0,
  reading_avg DECIMAL(3,1) DEFAULT 0,
  writing_avg DECIMAL(3,1) DEFAULT 0,
  speaking_avg DECIMAL(3,1) DEFAULT 0,
  overall_avg DECIMAL(3,1) DEFAULT 0,
  
  -- Statistics
  total_tests_taken INT DEFAULT 0,
  total_practice_hours DECIMAL(8,2) DEFAULT 0,
  highest_overall_band DECIMAL(3,1),
  highest_band_date TIMESTAMP,
  
  -- Progress tracking
  improvement_score DECIMAL(3,1), -- Latest - First score
  improvement_percentage DECIMAL(5,2),
  
  -- Streak
  practice_streak_days INT DEFAULT 0,
  longest_streak_days INT DEFAULT 0,
  
  -- Time tracking
  total_listening_time_seconds INT DEFAULT 0,
  total_reading_time_seconds INT DEFAULT 0,
  total_writing_time_seconds INT DEFAULT 0,
  total_speaking_time_seconds INT DEFAULT 0,
  
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CREATE INDEX idx_metrics_user_id ON performance_metrics(user_id);
  CREATE INDEX idx_metrics_overall_avg ON performance_metrics(overall_avg);
);
```

---

### 10. PAYMENTS Table
```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
  
  -- Payment details
  amount_cents INT NOT NULL, -- Stored in cents to avoid float issues
  currency VARCHAR(3) NOT NULL DEFAULT 'USD',
  payment_method VARCHAR(50), -- 'credit_card', 'paypal', 'bkash', etc.
  
  -- Stripe details
  stripe_charge_id VARCHAR(255) UNIQUE,
  stripe_invoice_id VARCHAR(255),
  
  -- Payment status
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
    -- Allowed values: 'pending', 'succeeded', 'failed', 'refunded', 'cancelled'
  
  -- Transaction details
  description VARCHAR(500),
  metadata JSON, -- Any additional data
  
  -- Refund info
  refund_amount_cents INT DEFAULT 0,
  refund_reason VARCHAR(255),
  refunded_at TIMESTAMP,
  
  -- Audit trail
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CREATE INDEX idx_payments_user_id ON payments(user_id);
  CREATE INDEX idx_payments_status ON payments(status);
  CREATE INDEX idx_payments_stripe_id ON payments(stripe_charge_id);
  CREATE INDEX idx_payments_created_at ON payments(created_at DESC);
  CREATE COMPOSITE INDEX idx_payments_user_status 
    ON payments(user_id, status);
);
```

---

## Database Relationships

### Primary Key Relationships
```
users
├── subscriptions (1:Many) - One user has many subscriptions
├── test_attempts (1:Many) - One user has many test attempts
├── payments (1:Many) - One user has many payments
├── performance_metrics (1:1) - One user has one metrics record
└── created tests (1:Many) - Admin creates many tests

tests
├── questions (1:Many) - One test has many questions
└── test_attempts (1:Many) - One test has many attempts

test_attempts
├── answers (1:Many) - One attempt has many answers
├── speaking_recordings (1:Many) - One attempt has many recordings
└── writing_submissions (1:Many) - One attempt has many submissions
```

---

## Indexing Strategy

### High-Priority Indexes (Most Frequent Queries)
```sql
-- User lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_id_active ON users(id, is_active);

-- Test attempt analysis
CREATE INDEX idx_attempts_user_created 
  ON test_attempts(user_id, created_at DESC);
CREATE INDEX idx_attempts_overall_band 
  ON test_attempts(overall_band DESC);

-- Answer analysis
CREATE INDEX idx_answers_attempt_correct 
  ON answers(test_attempt_id, is_correct);

-- Subscription status
CREATE INDEX idx_subscriptions_user_active 
  ON subscriptions(user_id, status) 
  WHERE status = 'active';

-- Payment processing
CREATE INDEX idx_payments_status_created 
  ON payments(status, created_at DESC);
```

### Composite Indexes for Common Join Queries
```sql
-- For getting user's recent tests with scores
CREATE INDEX idx_tests_attempts_user_band
  ON test_attempts(user_id, overall_band DESC, created_at DESC);

-- For questions in a test by type
CREATE INDEX idx_questions_test_type
  ON questions(test_id, question_type);

-- For answers in an attempt
CREATE INDEX idx_answers_attempt_question
  ON answers(test_attempt_id, question_id);
```

---

## Query Performance Considerations

### Common Query Patterns

**1. Get User's Latest Score**
```sql
SELECT overall_band, listening_score, reading_score, writing_score, speaking_score
FROM test_attempts
WHERE user_id = ? AND status = 'graded'
ORDER BY created_at DESC
LIMIT 1;
-- Index needed: (user_id, created_at DESC)
```

**2. Get Test Analytics for Dashboard**
```sql
SELECT 
  COUNT(*) as total_tests,
  AVG(overall_band) as avg_band,
  MAX(overall_band) as best_band
FROM test_attempts
WHERE user_id = ?
  AND created_at >= NOW() - INTERVAL '30 days';
-- Index needed: (user_id, created_at DESC)
```

**3. Find Weak Areas**
```sql
SELECT question_type, 
  COUNT(*) as total,
  COUNT(CASE WHEN is_correct THEN 1 END) as correct,
  ROUND(100.0 * COUNT(CASE WHEN is_correct THEN 1 END) / COUNT(*), 2) as percentage
FROM answers a
JOIN test_attempts ta ON a.test_attempt_id = ta.id
WHERE ta.user_id = ?
GROUP BY question_type
ORDER BY percentage ASC;
-- Indexes needed: (test_attempt_id), (user_id)
```

---

## Partitioning Strategy for Large Tables

### Test Attempts - Partition by Date
```sql
CREATE TABLE test_attempts (
  -- ... columns ...
) PARTITION BY RANGE (YEAR_MONTH(created_at)) (
  PARTITION p202401 VALUES LESS THAN (202402),
  PARTITION p202402 VALUES LESS THAN (202403),
  PARTITION p202403 VALUES LESS THAN (202404),
  -- ... more partitions ...
  PARTITION pmax VALUES LESS THAN MAXVALUE
);
```

### Answers - Partition by Test Attempt Date
```sql
CREATE TABLE answers (
  -- ... columns ...
) PARTITION BY RANGE (YEAR_MONTH((
  SELECT created_at FROM test_attempts 
  WHERE id = test_attempt_id
))) (
  -- Similar partitioning scheme
);
```

---

## Database Maintenance

### Regular Tasks

**Daily:**
- Backup database
- Monitor query performance
- Check replication lag (if using replicas)

**Weekly:**
- Analyze and update table statistics
- Vacuum and optimize tables
- Review slow query log

**Monthly:**
- Review and adjust indexes
- Archive old data if needed
- Full backup to separate storage

---

## Data Retention & GDPR Compliance

```sql
-- Archive old test attempts (> 2 years)
-- Keep performance metrics but mark attempts as archived
UPDATE test_attempts 
SET deleted_at = NOW()
WHERE created_at < NOW() - INTERVAL '2 years'
  AND deleted_at IS NULL;

-- Soft delete user data when requested
UPDATE users 
SET deleted_at = NOW(),
    email = CONCAT('deleted_', id),
    is_active = false
WHERE id = ?;

-- Purge deleted user data after 90 days
DELETE FROM users 
WHERE deleted_at < NOW() - INTERVAL '90 days';
```

---

## Migration Strategy

### Zero-Downtime Migrations
1. Create new column/table
2. Backfill data in background
3. Deploy code to use new column
4. Remove old column after confirmation

### Example: Add New Column
```sql
-- Step 1: Add new column with DEFAULT
ALTER TABLE test_attempts 
ADD COLUMN new_column VARCHAR(255) DEFAULT 'default_value';

-- Step 2: Backfill existing data
UPDATE test_attempts 
SET new_column = 'calculated_value'
WHERE new_column = 'default_value';

-- Step 3: Make NOT NULL if needed (after successful deployment)
ALTER TABLE test_attempts 
MODIFY COLUMN new_column VARCHAR(255) NOT NULL;

-- Step 4: Drop old column
ALTER TABLE test_attempts 
DROP COLUMN old_column;
```

---

**End of ER Diagram & Database Schema Documentation**
