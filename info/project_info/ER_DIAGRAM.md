# IELTS Platform - Entity Relationship Diagram (ERD)

## 1. Visual Diagram (Mermaid)

```mermaid
erDiagram
    USER ||--o| STUDENT_PROFILE : "has"
    USER ||--o| INSTRUCTOR_PROFILE : "has"
    USER ||--o{ TEST_RESULT : "completes"
    USER ||--o{ ACTIVITY_LOG : "generates"
    
    BATCH ||--o{ STUDENT_PROFILE : "contains"
    
    IELTS_TEST ||--o{ TEST_SECTION : "consists of"
    IELTS_TEST ||--o{ TEST_RESULT : "graded in"
    
    TEST_SECTION ||--o{ QUESTION : "contains"
    
    QUESTION ||--o{ QUESTION : "can be parent of (Group)"
    QUESTION ||--o{ ANSWER : "evaluated by"
    
    TEST_RESULT ||--o{ ANSWER : "stores"

    USER {
        uuid id PK
        string email
        string full_name
        string role
        boolean is_active
    }

    IELTS_TEST {
        uuid id PK
        string title
        string type
        integer duration_minutes
    }

    TEST_SECTION {
        uuid id PK
        uuid test_id FK
        string type "Listening/Reading/Writing/Speaking"
        string title
        json resources "Audio/Images"
    }

    QUESTION {
        uuid id PK
        uuid section_id FK
        uuid parent_id FK "Self-referencing for groups"
        string type
        json options
        string correct_answer
        float marks
    }

    TEST_RESULT {
        uuid id PK
        uuid user_id FK
        uuid test_id FK
        float overall_band_score
        float listening_score
        float reading_score
        float writing_score
        float speaking_score
        string status
    }

    ANSWER {
        uuid id PK
        uuid test_result_id FK
        uuid question_id FK
        text user_answer
        boolean is_correct
        float score_awarded
    }
```

## 2. Table Definitions

### User Table
- **id**: Primary Key (UUID)
- **email**: Unique email address
- **full_name**: User's full name
- **role**: System role (Admin, Instructor, Student)
- **is_active**: Account status

### IELTS Test Table
- **id**: Primary Key (UUID)
- **title**: Name of the test
- **type**: Academic or General Training
- **duration_minutes**: Total time allowed

### Test Section Table
- **id**: Primary Key (UUID)
- **test_id**: Foreign Key to IELTS Test
- **type**: Module type (Listening, Reading, Writing, Speaking)
- **title**: Section title (e.g., Part 1)
- **resources**: JSON data for audio files or reading passages

### Question Table
- **id**: Primary Key (UUID)
- **section_id**: Foreign Key to Test Section
- **parent_id**: Foreign Key to Question (for grouped questions)
- **type**: Question type (Multiple Choice, Fill Gap, etc.)
- **marks**: Points assigned to the question

### Test Result Table
- **id**: Primary Key (UUID)
- **user_id**: Foreign Key to User
- **test_id**: Foreign Key to IELTS Test
- **overall_band_score**: Calculated IELTS band (0-9)
- **listening_score/reading_score/etc**: Individual module scores

### Answer Table
- **id**: Primary Key (UUID)
- **test_result_id**: Foreign Key to Test Result
- **question_id**: Foreign Key to Question
- **user_answer**: The text/option submitted by the user
- **is_correct**: Boolean flag for auto-scoring
