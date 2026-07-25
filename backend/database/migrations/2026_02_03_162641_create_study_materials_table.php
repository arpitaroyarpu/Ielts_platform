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
        Schema::create('study_materials', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('title');
            $table->enum('type', ['pdf', 'video', 'article', 'lesson_plan', 'audio']);
            $table->string('category')->default('general'); // grammar, vocabulary, writing, etc.
            $table->text('description')->nullable();
            $table->string('file_path')->nullable(); // For uploaded files
            $table->string('url')->nullable(); // For external links
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('study_materials');
    }
};
