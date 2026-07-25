<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class TestSection extends Model
{
    use HasUuids;

    protected $fillable = [
        'test_id',
        'type',
        'title',
        'instructions',
        'duration_minutes',
        'total_marks',
        'order',
        'resources',
        'content'
    ];

    protected $casts = [
        'resources' => 'array'
    ];

    public function test()
    {
        return $this->belongsTo(IeltsTest::class, 'test_id');
    }

    public function questions()
    {
        return $this->hasMany(Question::class, 'section_id')->whereNull('parent_id')->orderBy('order', 'asc');
    }

    public function allQuestions()
    {
        return $this->hasMany(Question::class, 'section_id');
    }
}
