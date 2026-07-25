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
        Schema::create('instructor_profiles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->unique()->constrained('users')->onDelete('cascade');
            $table->string('phone_number');
            $table->date('date_of_birth');
            $table->enum('gender', ['male', 'female', 'other']);
            $table->string('nationality');
            $table->text('current_address');

            $table->string('highest_degree');
            $table->string('major_subject');
            $table->string('institution_name');
            $table->integer('graduation_year');

            $table->json('skills'); // e.g., ["Listening","Reading","Writing","Speaking"]
            $table->json('specialization'); // array of strings

            $table->string('english_proficiency_level'); // e.g., B2, C1, C2
            $table->json('other_languages')->nullable();

            $table->timestamps();

            $table->index('graduation_year');
            $table->index('nationality');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('instructor_profiles');
    }
};
