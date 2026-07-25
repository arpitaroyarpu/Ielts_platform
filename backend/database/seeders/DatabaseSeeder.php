<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Run Permission Seeder first
        $this->call(PermissionSeeder::class);

        // Run Admin Seeder
        $this->call(AdminSeeder::class);
        
        // Run Setting Seeder
        $this->call(SettingSeeder::class);

        // Run Study Material Seeder
        $this->call(StudyMaterialSeeder::class);

        // Run Vocabulary Seeder
        $this->call(VocabularySeeder::class);

        // Create a test student if not exists
        if (!User::where('email', 'student@example.com')->exists()) {
            User::factory()->create([
                'full_name' => 'Test Student',
                'email' => 'student@example.com',
                'role' => 'student',
                'password' => \Illuminate\Support\Facades\Hash::make('password123'),
            ]);
            $this->command->info('Test student created successfully.');
            $this->command->info('Email: student@example.com');
            $this->command->info('Password: password123');
        }
    }
}
