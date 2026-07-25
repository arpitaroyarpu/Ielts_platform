<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\InstructorProfile;
use Illuminate\Support\Facades\Hash;

class TeacherSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Check if teacher already exists
        if (!User::where('email', 'teacher@ielts.com')->exists()) {
            $user = User::create([
                'full_name' => 'IELTS Teacher',
                'email' => 'teacher@ielts.com',
                'password' => Hash::make('password123'),
                'role' => 'instructor',
                'is_active' => true,
                'email_verified_at' => now(),
            ]);

            // Create profile
            InstructorProfile::create([
                'user_id' => $user->id,
                'phone_number' => '+1234567890',
                'date_of_birth' => '1990-01-01',
                'gender' => 'other',
                'nationality' => 'Global',
                'current_address' => '123 Teacher Lane',
                'highest_degree' => 'PhD',
                'major_subject' => 'English Literature',
                'institution_name' => 'Oxford University',
                'graduation_year' => 2015,
                'skills' => ['Writing', 'Speaking'],
                'specialization' => ['IELTS Academic'],
                'ielts_score' => '9.0',
            ]);

            $this->command->info('Teacher user created successfully.');
            $this->command->info('Email: teacher@ielts.com');
            $this->command->info('Password: password123');
        } else {
            $this->command->info('Teacher user already exists.');
        }
    }
}
