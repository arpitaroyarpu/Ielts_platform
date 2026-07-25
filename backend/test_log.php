<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';

use App\Models\SystemLog;
use Illuminate\Support\Facades\Artisan;

$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

SystemLog::create([
    'level' => 'info',
    'event' => 'manual_test',
    'message' => 'Manual test log entry',
    'context' => ['test' => true]
]);

echo "Log entry created successfully.\n";
