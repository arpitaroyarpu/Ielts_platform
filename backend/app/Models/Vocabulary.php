<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Vocabulary extends Model
{
    use HasFactory;

    protected $fillable = [
        'word',
        'phonetic',
        'type',
        'definition',
        'example',
        'synonyms',
        'category',
        'audio_url',
    ];

    protected $casts = [
        'synonyms' => 'array',
    ];
}
