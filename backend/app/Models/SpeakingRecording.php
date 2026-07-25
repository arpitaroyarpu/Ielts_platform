<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class SpeakingRecording extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'test_attempt_id',
        'question_id',
        'recording_url',
        'duration_seconds',
        'ai_transcription',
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
