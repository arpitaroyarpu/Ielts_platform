<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Test extends Model
{
    use HasFactory, HasUuids;
    protected $fillable = ['title', 'module', 'difficulty', 'duration_minutes', 'passing_score', 'is_published', 'is_premium', 'created_by'];
    
    public function creator() { return $this->belongsTo(User::class, 'created_by'); }
    public function questions() { return $this->hasMany(Question::class)->orderBy('order'); }
    public function attempts() { return $this->hasMany(TestAttempt::class); }
}
