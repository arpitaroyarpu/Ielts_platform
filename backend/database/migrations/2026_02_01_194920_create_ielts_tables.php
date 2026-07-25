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
        // 1. IELTS Tests Table (Main Exam Entity)
        Schema::create('ielts_tests', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('title');
            $table->string('type')->default('academic'); // academic, general
            $table->string('difficulty_level')->default('medium'); // easy, medium, hard
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->integer('duration_minutes')->default(160); // Total estimated time
            $table->timestamps();
        });

        // 2. Test Sections Table (Listening, Reading, Writing, Speaking)
        Schema::create('test_sections', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('test_id')->constrained('ielts_tests')->onDelete('cascade');
            $table->string('type'); // listening, reading, writing, speaking
            $table->string('title');
            $table->text('instructions')->nullable();
            $table->integer('duration_minutes');
            $table->integer('total_marks')->default(40); // Standard section marks
            $table->integer('order')->default(1);
            $table->timestamps();
        });

        // 3. Questions Table
        Schema::create('questions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('section_id')->constrained('test_sections')->onDelete('cascade');
            $table->string('type'); // mcq, fill_gap, matching, true_false, essay, speaking_prompt
            $table->text('content'); // The question text or main prompt
            $table->json('options')->nullable(); // For MCQ options
            $table->text('correct_answer')->nullable(); // For auto-grading
            $table->text('explanation')->nullable(); // For review
            $table->integer('marks')->default(1);
            $table->integer('order')->default(1);
            $table->text('media_url')->nullable(); // For audio/images
            $table->timestamps();
        });
        
        // 4. Test Results Table
        Schema::create('test_results', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignUuid('test_id')->constrained('ielts_tests')->onDelete('cascade');
            $table->float('overall_band_score')->nullable();
            $table->float('listening_score')->nullable();
            $table->float('reading_score')->nullable();
            $table->float('writing_score')->nullable();
            $table->float('speaking_score')->nullable();
            $table->string('status')->default('in_progress'); // in_progress, completed, graded
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('test_results');
        Schema::dropIfExists('questions');
        Schema::dropIfExists('test_sections');
        Schema::dropIfExists('ielts_tests');
    }
};
