<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class StudentSubmission extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'user_id',
        'test_id',
        'question_id',
        'type',
        'content',
        'status',
        'ai_score',
        'ai_feedback',
        'human_score',
        'human_feedback',
        'examiner_id',
        'submitted_at',
        'evaluated_at',
    ];

    protected $casts = [
        'ai_feedback' => 'array',
        'human_feedback' => 'array',
        'submitted_at' => 'datetime',
        'evaluated_at' => 'datetime',
        'ai_score' => 'float',
        'human_score' => 'float',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function test()
    {
        return $this->belongsTo(IeltsTest::class);
    }

    public function question()
    {
        return $this->belongsTo(Question::class);
    }

    public function examiner()
    {
        return $this->belongsTo(User::class, 'examiner_id');
    }
}
