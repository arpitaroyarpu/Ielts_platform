<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class WritingSubmission extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'test_attempt_id',
        'question_id',
        'content',
        'word_count',
        'ai_score',
        'ai_feedback',
        'instructor_score',
        'instructor_feedback'
    ];

    public function testAttempt()
    {
        return $this->belongsTo(TestAttempt::class);
    }

    public function question()
    {
        return $this->belongsTo(Question::class);
    }
}
