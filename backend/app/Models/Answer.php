<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Answer extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'test_result_id', 
        'question_id', 
        'user_answer', 
        'is_correct', 
        'score_awarded'
    ];

    protected $casts = [
        'is_correct' => 'boolean',
        'score_awarded' => 'float',
    ];

    public function testResult()
    {
        return $this->belongsTo(TestResult::class);
    }

    public function question()
    {
        return $this->belongsTo(Question::class);
    }
}
