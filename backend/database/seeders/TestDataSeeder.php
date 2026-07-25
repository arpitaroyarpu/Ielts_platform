<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\IeltsTest;
use App\Models\TestSection;
use App\Models\Question;
use Illuminate\Support\Str;

class TestDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->command->info('Creating IELTS test data...');

        // Create Full Mock Tests
        $this->createFullMockTest('Mock Test 01', 1);
        $this->createFullMockTest('Mock Test 02', 2);
        $this->createFullMockTest('Mock Test 03', 3);

        // Create Section Tests
        $this->createSectionTest('Listening Practice 1', 'listening', 1);
        $this->createSectionTest('Listening Practice 2', 'listening', 2);
        $this->createSectionTest('Reading Practice 1', 'reading', 1);
        $this->createSectionTest('Reading Practice 2', 'reading', 2);
        $this->createSectionTest('Writing Task 1 Practice', 'writing', 1);
        $this->createSectionTest('Writing Task 2 Practice', 'writing', 2);
        $this->createSectionTest('Speaking Practice 1', 'speaking', 1);

        $this->command->info('Test data created successfully!');
    }

    private function createFullMockTest($title, $number)
    {
        $test = IeltsTest::create([
            'id' => (string) Str::uuid(),
            'title' => $title,
            'description' => "Complete IELTS mock test $number with all four sections (Listening, Reading, Writing, Speaking)",
            'type' => 'academic',
            'difficulty_level' => 'medium',
            'duration_minutes' => 180, // 3 hours total
            'is_active' => true,
            'test_format' => 'full', // full, listening, reading, writing, speaking
            'status' => 'published',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Create sections for full mock test
        $this->createListeningSection($test->id, $number);
        $this->createReadingSection($test->id, $number);
        $this->createWritingSection($test->id, $number);
        $this->createSpeakingSection($test->id, $number);

        $this->command->info("Created: $title");
    }

    private function createSectionTest($title, $type, $number)
    {
        $durations = [
            'listening' => 40,
            'reading' => 60,
            'writing' => 60,
            'speaking' => 15,
        ];

        $test = IeltsTest::create([
            'id' => (string) Str::uuid(),
            'title' => $title,
            'description' => "Practice test focusing on $type skills",
            'type' => 'academic',
            'difficulty_level' => 'medium',
            'duration_minutes' => $durations[$type],
            'is_active' => true,
            'test_format' => $type,
            'status' => 'published',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Create section based on type
        switch ($type) {
            case 'listening':
                $this->createListeningSection($test->id, $number);
                break;
            case 'reading':
                $this->createReadingSection($test->id, $number);
                break;
            case 'writing':
                $this->createWritingSection($test->id, $number);
                break;
            case 'speaking':
                $this->createSpeakingSection($test->id, $number);
                break;
        }

        $this->command->info("Created: $title");
    }

    private function createListeningSection($testId, $number)
    {
        $section = TestSection::create([
            'id' => (string) Str::uuid(),
            'test_id' => $testId,
            'type' => 'listening',
            'order' => 1,
            'title' => 'Listening Test',
            'instructions' => 'Listen to the audio and answer the questions.',
            'duration_minutes' => 40,
            'total_marks' => 40,
            'resources' => json_encode([
                'audio_url' => 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
            ]),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Create sample questions
        for ($i = 1; $i <= 10; $i++) {
            Question::create([
                'id' => (string) Str::uuid(),
                'section_id' => $section->id,
                'order' => $i,
                'type' => 'multiple_choice',
                'content' => "Listening Question $i: What did the speaker say about...?",
                'options' => json_encode([
                    'A) Option A',
                    'B) Option B',
                    'C) Option C',
                    'D) Option D',
                ]),
                'correct_answer' => 'A',
                'marks' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    private function createReadingSection($testId, $number)
    {
        $section = TestSection::create([
            'id' => (string) Str::uuid(),
            'test_id' => $testId,
            'type' => 'reading',
            'order' => 2,
            'title' => 'Reading Test',
            'instructions' => 'Read the passages and answer the questions.',
            'duration_minutes' => 60,
            'total_marks' => 40,
            'content' => '<h2>Reading Passage</h2><p>The history of the English language is a fascinating journey through time. English belongs to the Germanic branch of the Indo-European language family...</p><p>Over the centuries, English has evolved significantly. The language we speak today is quite different from Old English spoken in medieval times...</p>',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Create sample questions
        for ($i = 1; $i <= 10; $i++) {
            $types = ['multiple_choice', 'true_false', 'fill_blank', 'matching'];
            $type = $types[array_rand($types)];

            $questionData = [
                'id' => (string) Str::uuid(),
                'section_id' => $section->id,
                'order' => $i,
                'type' => $type,
                'content' => "Question $i: According to the passage...",
                'marks' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ];

            if ($type === 'multiple_choice') {
                $questionData['options'] = json_encode([
                    'A) The English language is static',
                    'B) English has evolved over time',
                    'C) Old English is the same as modern English',
                    'D) English is not related to other languages',
                ]);
                $questionData['correct_answer'] = 'B';
            } elseif ($type === 'true_false') {
                $questionData['options'] = json_encode(['True', 'False']);
                $questionData['correct_answer'] = 'True';
            } else {
                $questionData['correct_answer'] = 'evolved';
            }

            Question::create($questionData);
        }
    }

    private function createWritingSection($testId, $number)
    {
        // Task 1
        $section1 = TestSection::create([
            'id' => (string) Str::uuid(),
            'test_id' => $testId,
            'type' => 'writing',
            'order' => 3,
            'title' => 'Writing Task 1',
            'instructions' => 'Write at least 150 words describing the information shown.',
            'duration_minutes' => 20,
            'total_marks' => 33,
            'content' => '<h3>Writing Task 1</h3><p>The chart below shows the percentage of households in different countries that owned computers between 2000 and 2020.</p><p>Summarize the information by selecting and reporting the main features, and make comparisons where relevant.</p>',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Question::create([
            'id' => (string) Str::uuid(),
            'section_id' => $section1->id,
            'order' => 1,
            'type' => 'essay',
            'content' => 'Describe the information shown in the chart above. Write at least 150 words.',
            'marks' => 33,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Task 2
        $section2 = TestSection::create([
            'id' => (string) Str::uuid(),
            'test_id' => $testId,
            'type' => 'writing',
            'order' => 4,
            'title' => 'Writing Task 2',
            'instructions' => 'Write at least 250 words presenting your argument.',
            'duration_minutes' => 40,
            'total_marks' => 67,
            'content' => '<h3>Writing Task 2</h3><p>Some people believe that technology has made our lives more complicated. Others think technology has made our lives easier.</p><p>Discuss both views and give your own opinion.</p>',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Question::create([
            'id' => (string) Str::uuid(),
            'section_id' => $section2->id,
            'order' => 1,
            'type' => 'essay',
            'content' => 'Write an essay discussing both views and giving your opinion. Write at least 250 words.',
            'marks' => 67,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createSpeakingSection($testId, $number)
    {
        $section = TestSection::create([
            'id' => (string) Str::uuid(),
            'test_id' => $testId,
            'type' => 'speaking',
            'order' => 5,
            'title' => 'Speaking Test',
            'instructions' => 'Answer the questions by recording your responses.',
            'duration_minutes' => 15,
            'total_marks' => 100,
            'content' => '<h3>Part 1: Introduction</h3><p>Questions about yourself and familiar topics.</p><h3>Part 2: Long Turn</h3><p>Speak for 1-2 minutes on a given topic.</p><h3>Part 3: Discussion</h3><p>More abstract questions related to Part 2.</p>',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Part 1 Questions
        $part1Questions = [
            'What is your full name?',
            'Where are you from?',
            'Do you work or study?',
            'What do you like about your hometown?',
        ];

        foreach ($part1Questions as $i => $questionText) {
            Question::create([
                'id' => (string) Str::uuid(),
                'section_id' => $section->id,
                'order' => $i + 1,
                'type' => 'recording',
                'content' => $questionText,
                'marks' => 8,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Part 2 Question
        Question::create([
            'id' => (string) Str::uuid(),
            'section_id' => $section->id,
            'order' => 5,
            'type' => 'recording',
            'content' => '<strong>Part 2:</strong> Describe a memorable event in your life. You should say:<ul><li>What the event was</li><li>When it happened</li><li>Who was involved</li><li>Why it was memorable</li></ul>',
            'marks' => 25,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Part 3 Questions
        $part3Questions = [
            'How do people in your country celebrate important events?',
            'Do you think traditional celebrations are important? Why?',
            'How have celebrations changed in recent years?',
        ];

        foreach ($part3Questions as $i => $questionText) {
            Question::create([
                'id' => (string) Str::uuid(),
                'section_id' => $section->id,
                'order' => $i + 6,
                'type' => 'recording',
                'content' => $questionText,
                'marks' => 22,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
