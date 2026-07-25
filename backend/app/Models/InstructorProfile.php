<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class InstructorProfile extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'user_id',
        'phone_number',
        'date_of_birth',
        'gender',
        'nationality',
        'current_address',
        'highest_degree',
        'major_subject',
        'institution_name',
        'graduation_year',
        'skills',
        'specialization',
        'ielts_score',
        'ielts_certificate_url',
    ];

    protected $casts = [
        'date_of_birth' => 'date',
        'skills' => 'array',
        'specialization' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
