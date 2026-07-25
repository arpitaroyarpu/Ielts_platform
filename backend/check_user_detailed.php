<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;

$user = User::where('email', 'admin@example.com')->first();
if ($user) {
    echo "User found: {$user->name}\n";
    echo "Role attribute: {$user->role}\n";
    echo "Is admin? " . ($user->role === 'admin' ? 'Yes' : 'No') . "\n";
    echo "Has 'create_questions' permission? " . ($user->hasPermission('create_questions') ? 'Yes' : 'No') . "\n";
    
    echo "\nRoles through relationship:\n";
    foreach ($user->roles as $role) {
        echo "- Role: {$role->name} (slug: {$role->slug})\n";
        echo "  Permissions:\n";
        foreach ($role->permissions as $perm) {
            echo "  - {$perm->slug}\n";
        }
    }
} else {
    echo "User admin@example.com not found.\n";
}
