<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Permission;
use Illuminate\Support\Str;

class PermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $permissions = [
            'User Management' => [
                'view_users',
                'create_users',
                'edit_users',
                'delete_users',
            ],
            'Role Management' => [
                'view_roles',
                'create_roles',
                'edit_roles',
                'delete_roles',
            ],
            'Test Management' => [
                'view_tests',
                'create_tests',
                'edit_tests',
                'delete_tests',
            ],
            'Content Management' => [
                'manage_materials',
                'manage_announcements',
            ],
            'Evaluation' => [
                'view_submissions',
                'evaluate_submissions',
            ],
            'Question Management' => [
                'view_questions',
                'create_questions',
                'edit_questions',
                'delete_questions',
                'import_questions',
                'bulk_upload_questions',
            ],
        ];

        foreach ($permissions as $group => $perms) {
            foreach ($perms as $perm) {
                Permission::firstOrCreate(
                    ['slug' => $perm],
                    [
                        'name' => Str::title(str_replace('_', ' ', $perm)),
                        'group' => $group,
                        'description' => "Allows user to " . str_replace('_', ' ', $perm),
                    ]
                );
            }
        }
    }
}
