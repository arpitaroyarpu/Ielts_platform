<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('test_sections', function (Blueprint $table) {
            $table->json('resources')->nullable()->after('instructions'); // Stores array of file URLs or content
            $table->text('content')->nullable()->after('resources'); // Stores text content (e.g. reading passage)
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('test_sections', function (Blueprint $table) {
            $table->dropColumn(['resources', 'content']);
        });
    }
};
