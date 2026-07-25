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
        Schema::create('ai_rubrics', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->enum('type', ['writing_task_1', 'writing_task_2', 'speaking_part_1', 'speaking_part_2', 'speaking_part_3']);
            $table->json('criteria'); // Stores criteria, descriptions, and weights
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('student_submissions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignUuid('test_id')->nullable()->constrained('ielts_tests')->onDelete('set null');
            $table->foreignUuid('question_id')->nullable()->constrained('questions')->onDelete('set null');
            $table->enum('type', ['writing', 'speaking']);
            $table->longText('content')->nullable(); // Text for writing, URL for speaking
            $table->enum('status', ['pending', 'processing', 'evaluated', 'reviewed'])->default('pending');
            
            // Scores
            $table->float('ai_score')->nullable();
            $table->json('ai_feedback')->nullable();
            
            $table->float('human_score')->nullable();
            $table->json('human_feedback')->nullable();
            $table->foreignUuid('examiner_id')->nullable()->constrained('users')->onDelete('set null');
            
            $table->timestamp('submitted_at')->useCurrent();
            $table->timestamp('evaluated_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_submissions');
        Schema::dropIfExists('ai_rubrics');
    }
};
