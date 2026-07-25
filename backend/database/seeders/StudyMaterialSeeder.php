<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\StudyMaterial;

class StudyMaterialSeeder extends Seeder
{
    public function run()
    {
        $materials = [
            [
                'title' => 'IELTS Reading Strategies: Skimming and Scanning',
                'type' => 'pdf',
                'category' => 'reading',
                'description' => 'Master the art of skimming and scanning to answer reading questions faster and more accurately.',
                'url' => 'https://example.com/reading-strategies.pdf',
                'is_active' => true,
            ],
            [
                'title' => 'Top 10 Tips for Writing Task 2',
                'type' => 'article',
                'category' => 'writing',
                'description' => 'Essential tips to improve your band score in Writing Task 2, focusing on coherence and cohesion.',
                'url' => 'https://example.com/writing-task-2-tips',
                'is_active' => true,
            ],
            [
                'title' => 'Speaking Part 2: Cue Card Practice',
                'type' => 'video',
                'category' => 'speaking',
                'description' => 'Watch a band 9 demonstration of how to tackle the cue card section in Speaking Part 2.',
                'url' => 'https://www.youtube.com/watch?v=example',
                'is_active' => true,
            ],
            [
                'title' => 'Listening for Specific Information',
                'type' => 'lesson_plan',
                'category' => 'listening',
                'description' => 'A structured lesson plan to practice listening for specific details like names, numbers, and dates.',
                'url' => 'https://example.com/listening-lesson',
                'is_active' => true,
            ],
            [
                'title' => 'Common Grammar Mistakes in IELTS',
                'type' => 'pdf',
                'category' => 'grammar',
                'description' => 'Avoid these common grammatical errors to ensure a higher score in Writing and Speaking.',
                'url' => 'https://example.com/grammar-mistakes.pdf',
                'is_active' => true,
            ],
            [
                'title' => 'Vocabulary for Academic Writing',
                'type' => 'article',
                'category' => 'vocabulary',
                'description' => 'A comprehensive list of academic vocabulary to enhance your writing essays.',
                'url' => 'https://example.com/academic-vocabulary',
                'is_active' => true,
            ],
            [
                'title' => 'Mock Test 1: Full Listening Audio',
                'type' => 'audio',
                'category' => 'listening',
                'description' => 'Full length audio for Mock Test 1 listening section.',
                'url' => 'https://example.com/mock-test-1-audio.mp3',
                'is_active' => true,
            ],
            [
                'title' => 'Understanding the Marking Criteria',
                'type' => 'video',
                'category' => 'general',
                'description' => 'Detailed explanation of how IELTS examiners mark your Speaking and Writing tests.',
                'url' => 'https://www.youtube.com/watch?v=criteria',
                'is_active' => true,
            ],
        ];

        foreach ($materials as $material) {
            StudyMaterial::create($material);
        }
    }
}
