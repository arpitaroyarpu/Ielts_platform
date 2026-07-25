<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class IeltsTest extends Model
{
    use HasUuids;

    protected $fillable = [
        'title',
        'type',
        'difficulty_level',
        'description',
        'is_active',
        'status',
        'duration_minutes',
        'test_format'
    ];

    public function sections()
    {
        return $this->hasMany(TestSection::class, 'test_id');
    }
}
