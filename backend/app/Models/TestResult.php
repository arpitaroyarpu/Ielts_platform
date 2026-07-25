<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class TestResult extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'user_id',
        'test_id',
        'overall_band_score',
        'listening_score',
        'reading_score',
        'writing_score',
        'speaking_score',
        'status',
        'completed_at',
    ];

    protected $casts = [
        'overall_band_score' => 'float',
        'listening_score' => 'float',
        'reading_score' => 'float',
        'writing_score' => 'float',
        'speaking_score' => 'float',
        'completed_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function test()
    {
        return $this->belongsTo(IeltsTest::class, 'test_id'); // Ensure foreign key is specified if not default
    }

    public function answers()
    {
        return $this->hasMany(Answer::class);
    }
}
