<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\User;
use App\Models\IeltsTest;
use App\Models\TestSection;
use App\Models\Question;
use App\Http\Controllers\TestExecutionController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SmokeTestEvaluation extends Command
{
    protected $signature = 'test:smoke-evaluation';
    protected $description = 'Smoke test for evaluation flow';

    public function handle()
    {
        $this->info('Starting Smoke Test for Evaluation Flow...');

        // 1. Setup User
        $user = User::firstOrCreate(
            ['email' => 'student@test.com'],
            ['full_name' => 'Test Student', 'password' => bcrypt('password'), 'role' => 'student']
        );
        Auth::login($user);
        $this->info('User logged in: ' . $user->email);

        // 2. Setup Test Data
        $test = IeltsTest::firstOrCreate(
            ['title' => 'Smoke Test Exam'],
            ['type' => 'academic', 'difficulty_level' => 'medium', 'duration_minutes' => 60]
        );

        $section = TestSection::firstOrCreate(
            ['test_id' => $test->id, 'title' => 'Listening Section 1'],
            ['type' => 'listening', 'duration_minutes' => 10, 'total_marks' => 10]
        );

        $question = Question::firstOrCreate(
            ['section_id' => $section->id, 'content' => 'What is the capital of France?'],
            [
                'type' => 'mcq',
                'options' => ['Paris', 'London', 'Berlin'],
                'correct_answer' => 'Paris',
                'marks' => 1
            ]
        );
        $this->info('Test data setup complete.');

        // 3. Start Test
        $controller = new TestExecutionController();
        $startRequest = Request::create('/api/tests/' . $test->id . '/start', 'POST');
        // We need to bind the user to the request if using $request->user(), 
        // but Auth::user() is used in controller so Auth::login should work.
        
        $response = $controller->startTest($startRequest, $test->id);
        $content = json_decode($response->getContent(), true);
        
        if ($response->getStatusCode() !== 201) {
            $this->error('Start Test Failed: ' . json_encode($content));
            return;
        }
        
        $testResultId = $content['test_result_id'];
        $this->info('Test Started. Result ID: ' . $testResultId);

        // 4. Submit Answer (Correct)
        $answerRequest = Request::create('/api/attempts/' . $testResultId . '/submit-answer', 'POST', [
            'question_id' => $question->id,
            'user_answer' => 'Paris'
        ]);
        $response = $controller->submitAnswer($answerRequest, $testResultId);
        $content = json_decode($response->getContent(), true);
        
        if ($response->getStatusCode() !== 200) {
             $this->error('Submit Answer Failed: ' . json_encode($content));
             return;
        }
        $this->info('Answer Submitted. Result: ' . ($content['answer']['is_correct'] ? 'Correct' : 'Incorrect'));

        // 5. Submit Test
        $submitRequest = Request::create('/api/attempts/' . $testResultId . '/submit', 'POST');
        $response = $controller->submitTest($submitRequest, $testResultId);
        $content = json_decode($response->getContent(), true);
        
        if ($response->getStatusCode() !== 200) {
             $this->error('Submit Test Failed: ' . json_encode($content));
             return;
        }
        
        $this->info('Test Submitted. Final Scores:');
        $this->info('Listening: ' . $content['results']['listening_score']);
        $this->info('Overall Band: ' . $content['results']['overall_band_score']);

        $this->info('Smoke Test Completed Successfully!');
    }
}
