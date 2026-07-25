<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Role;
use App\Models\Permission;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Create Super Admin Role if not exists
        $adminRole = Role::firstOrCreate(
            ['slug' => 'super-admin'],
            [
                'name' => 'Super Admin',
                'description' => 'Full access to everything',
            ]
        );

        // 2. Assign all permissions to Super Admin Role
        $permissions = Permission::all();
        $pivotData = [];
        foreach ($permissions as $permission) {
            $pivotData[$permission->id] = ['id' => (string) Str::uuid()];
        }
        $adminRole->permissions()->sync($pivotData);

        // 3. Create or Update Admin User
        $admin = User::where('email', 'admin@ielts.com')->first();
        
        if (!$admin) {
            $admin = User::create([
                'full_name' => 'Super Admin',
                'email' => 'admin@ielts.com',
                'password' => Hash::make('password123'),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]);
            $this->command->info('Admin user created successfully.');
        } else {
            $this->command->info('Admin user already exists.');
        }

        // 4. Ensure admin user has the Super Admin role
        if (!$admin->roles->contains($adminRole->id)) {
            $admin->roles()->attach($adminRole->id, ['id' => (string) Str::uuid()]);
            $this->command->info('Super Admin role assigned to admin user.');
        }
    }
}
