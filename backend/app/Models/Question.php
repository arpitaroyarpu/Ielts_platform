<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Question extends Model
{
    use HasUuids;

    protected $fillable = [
        'section_id',
        'parent_id',
        'type',
        'content',
        'translations',
        'options',
        'correct_answer',
        'explanation',
        'marks',
        'order',
        'media_url',
        'cloudinary_public_id'
    ];

    protected $casts = [
        'options' => 'array',
        'translations' => 'array',
        'correct_answer' => 'array',
    ];

    public function section()
    {
        return $this->belongsTo(TestSection::class, 'section_id');
    }

    public function parent()
    {
        return $this->belongsTo(Question::class, 'parent_id');
    }

    public function children()
    {
        return $this->hasMany(Question::class, 'parent_id');
    }
}
