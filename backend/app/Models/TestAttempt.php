<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\SoftDeletes;

class TestAttempt extends Model
{
    use HasFactory, HasUuids, SoftDeletes;
    protected $fillable = ['user_id', 'test_id', 'listening_score', 'reading_score', 'writing_score', 'speaking_score', 'overall_band', 'status', 'started_at', 'completed_at', 'time_spent_seconds'];
    protected $casts = ['started_at' => 'datetime', 'completed_at' => 'datetime'];

    public function user() { return $this->belongsTo(User::class); }
    public function test() { return $this->belongsTo(Test::class); }
    public function answers() { return $this->hasMany(Answer::class); }
    public function speakingRecordings() { return $this->hasMany(SpeakingRecording::class); }
    public function writingSubmissions() { return $this->hasMany(WritingSubmission::class); }
}
