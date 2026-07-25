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
        Schema::create('vocabularies', function (Blueprint $table) {
            $table->id();
            $table->string('word');
            $table->string('phonetic')->nullable();
            $table->string('type'); // verb, noun, adjective, etc.
            $table->text('definition');
            $table->text('example')->nullable();
            $table->json('synonyms')->nullable(); // Store as JSON array
            $table->string('category')->default('General'); // Academic, Personality, etc.
            $table->string('audio_url')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('vocabularies');
    }
};
