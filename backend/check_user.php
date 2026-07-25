<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = \App\Models\User::where('email', 'admin@ielts.com')->first();
if ($user) {
    echo "User found: " . $user->email . "\n";
    echo "Role column: " . $user->role . "\n";
    echo "Roles assigned: " . $user->roles->pluck('slug')->implode(', ') . "\n";
    echo "Permissions check (create_questions): " . ($user->hasPermission('create_questions') ? 'YES' : 'NO') . "\n";
} else {
    echo "User not found\n";
}
