<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Auth\Passwords\CanResetPassword;
use Tymon\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable, HasUuids, CanResetPassword;

    protected $fillable = [
        'email',
        'password',
        'full_name',
        'role',
        'is_active',
        'profile_picture_url',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'is_active' => 'boolean',
    ];

    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        // Get permissions if user is admin or has roles
        $permissions = [];
        if ($this->role === 'admin') {
            // In a real app, we might want to fetch all from DB, 
            // but for JWT size, maybe just a flag.
            // For now, we'll let the frontend handle 'admin' role having all perms.
            $permissions = ['*']; 
        } else {
            $permissions = $this->roles->flatMap->permissions->pluck('slug')->unique()->toArray();
        }

        return [
            'role' => $this->role,
            'permissions' => $permissions
        ];
    }
    
    public function hasActiveSubscription() {
        return $this->subscriptions()->where('status', 'active')->where('expires_at', '>', now())->exists();
    }

    public function subscriptions() {
        return $this->hasMany(Subscription::class);
    }

    public function studentProfile()
    {
        return $this->hasOne(StudentProfile::class);
    }

    public function instructorProfile()
    {
        return $this->hasOne(InstructorProfile::class);
    }

    // Role & Permission Relationships
    public function roles()
    {
        return $this->belongsToMany(Role::class, 'role_user');
    }

    public function hasRole($role)
    {
        if (is_string($role)) {
            return $this->roles->contains('slug', $role);
        }
        return !! $role->intersect($this->roles)->count();
    }

    public function hasPermission($permission)
    {
        // Super admins have all permissions
        if ($this->role === 'admin') {
            return true;
        }

        \Illuminate\Support\Facades\Log::info('Checking permission', [
            'user_id' => $this->id,
            'role' => $this->role,
            'permission' => $permission
        ]);

        return $this->roles->flatMap->permissions->pluck('slug')->contains($permission);
    }
}
