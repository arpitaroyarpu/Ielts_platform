<?php

namespace App\Http\Controllers;

use App\Models\IeltsTest;
use App\Models\TestResult;
use App\Models\Answer;
use App\Models\Question;
use App\Models\StudentSubmission;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class TestExecutionController extends Controller
{
    // Start a new test attempt or resume existing one
    public function startTest(Request $request, $testId)
    {
        $module = $request->input('module'); // e.g., 'reading', 'writing', 'listening', 'full'

        // Load test with sections, questions (parents only due to model scope), and their children
        $query = IeltsTest::with(['sections' => function($query) use ($module) {
            if ($module && $module !== 'full') {
                $query->where('type', $module);
            }
            $query->orderBy('order', 'asc');
        }, 'sections.questions.children']);

        $test = $query->findOrFail($testId);
        $user = Auth::user();

        // Check for existing in-progress attempt for this specific test and module configuration
        // For now, we'll just check for any in-progress attempt for this test
        $existingAttempt = TestResult::where('user_id', $user->id)
            ->where('test_id', $test->id)
            ->where('status', 'in_progress')
            ->first();

        if ($existingAttempt) {
            // Load existing answers
            $existingAttempt->load('answers');

            return response()->json([
                'message' => 'Resuming test attempt',
                'test_result_id' => $existingAttempt->id,
                'test' => $test,
                'existing_answers' => $existingAttempt->answers->mapWithKeys(function ($answer) {
                    return [$answer->question_id => $answer->user_answer];
                })
            ], 200);
        }

        // Create a new TestResult record to track this attempt
        $testResult = TestResult::create([
            'user_id' => $user->id,
            'test_id' => $test->id,
            'status' => 'in_progress',
        ]);

        return response()->json([
            'message' => 'Test started successfully',
            'test_result_id' => $testResult->id,
            'test' => $test,
            'existing_answers' => []
        ], 201);
    }

    // Submit an answer for a specific question
    public function submitAnswer(Request $request, $testResultId)
    {
        $questionId = $request->question_id;

        // Handle Fallback Questions (if frontend sends a fallback ID because section has no questions)
        if (str_starts_with($questionId, 'fallback-')) {
            $parts = explode('-', $questionId);
            $sectionId = end($parts);

            // Check if a dummy question already exists for this section
            $question = Question::where('section_id', $sectionId)
                ->where('content', 'LIKE', '%Manual Response Required%')
                ->first();

            if (!$question) {
                $section = \App\Models\TestSection::find($sectionId);
                if ($section) {
                    $question = Question::create([
                        'section_id' => $sectionId,
                        'type' => $section->type === 'writing' ? 'essay' : 'speaking',
                        'content' => 'Manual Response Required (Auto-generated)',
                        'marks' => 1,
                        'order' => 1
                    ]);
                }
            }

            if ($question) {
                $questionId = $question->id;
            }
        }

        $request->merge(['question_id' => $questionId]);

        $request->validate([
            'question_id' => 'required|exists:questions,id',
            'user_answer' => 'required', // can be string or json
        ]);

        $testResult = TestResult::where('id', $testResultId)
            ->where('user_id', Auth::id())
            ->firstOrFail();

        if ($testResult->status !== 'in_progress') {
            return response()->json(['error' => 'Test attempt is not active'], 400);
        }

        $question = Question::findOrFail($request->question_id);

        // Basic auto-grading logic
        $isCorrect = false;
        $score = 0;

        // Auto-grade specific types
        if (in_array($question->type, ['mcq', 'multiple_choice', 'fill_gap', 'true_false', 'matching'])) {
             $isCorrect = false;
             $score = 0;

             $correctRaw = $question->correct_answer;
             $submittedRaw = $request->user_answer;

             // Helper to decode JSON or return as is, with comma fallback
             $decode = function($val) {
                 if (is_array($val)) return $val;
                 $decoded = json_decode($val, true);
                 if (json_last_error() === JSON_ERROR_NONE) return $decoded;

                 // Fallback for comma-separated values (common in fill_blank)
                 if (is_string($val) && strpos($val, ',') !== false) {
                     return array_map('trim', explode(',', $val));
                 }

                 return $val;
             };

             $correctData = $decode($correctRaw);
             $submittedData = $decode($submittedRaw);

             // Normalize to array for comparison if one is array and other is scalar
             if (is_array($correctData) && !is_array($submittedData)) $submittedData = [$submittedData];
             if (!is_array($correctData) && is_array($submittedData)) $correctData = [$correctData];

             if (is_array($correctData) && is_array($submittedData)) {
                 if (count($correctData) === count($submittedData)) {
                     $allMatch = true;
                     foreach ($correctData as $i => $cVal) {
                         $sVal = $submittedData[$i] ?? '';
                         if (strcasecmp(trim((string)$cVal), trim((string)$sVal)) !== 0) {
                             $allMatch = false;
                             break;
                         }
                     }
                     if ($allMatch) {
                         $isCorrect = true;
                         $score = $question->marks;
                     }
                 }
             } else {
                 // Simple string comparison
                 if (strcasecmp(trim((string)$correctData), trim((string)$submittedData)) === 0) {
                     $isCorrect = true;
                     $score = $question->marks;
                 }
             }
        }

        $answer = Answer::updateOrCreate(
            [
                'test_result_id' => $testResult->id,
                'question_id' => $question->id,
            ],
            [
                'user_answer' => is_array($request->user_answer) ? json_encode($request->user_answer) : $request->user_answer,
                'is_correct' => $isCorrect,
                'score_awarded' => $score
            ]
        );

        return response()->json(['message' => 'Answer saved', 'answer' => $answer]);
    }

    private function calculateBandScore($correct, $total)
    {
        if ($total == 0) return 0;
        $percentage = ($correct / $total) * 100;

        if ($percentage >= 95) return 9.0;
        if ($percentage >= 90) return 8.5;
        if ($percentage >= 85) return 8.0;
        if ($percentage >= 75) return 7.5;
        if ($percentage >= 65) return 7.0;
        if ($percentage >= 55) return 6.5;
        if ($percentage >= 45) return 6.0;
        if ($percentage >= 35) return 5.5;
        if ($percentage >= 25) return 5.0;
        if ($percentage >= 15) return 4.0;
        return 3.5;
    }

    // Submit the entire test
    public function submitTest(Request $request, $testResultId)
    {
        $testResult = TestResult::where('id', $testResultId)
            ->where('user_id', Auth::id())
            ->firstOrFail();

        if ($testResult->status !== 'in_progress') {
             return response()->json(['error' => 'Test attempt is already completed or invalid'], 400);
        }

        // Calculate scores per section
        $answers = $testResult->answers()->with('question.section')->get();

        $listeningRaw = $answers->filter(function($a) {
            return $a->question && $a->question->section && $a->question->section->type === 'listening';
        })->sum('score_awarded');

        $readingRaw = $answers->filter(function($a) {
            return $a->question && $a->question->section && $a->question->section->type === 'reading';
        })->sum('score_awarded');

        // Convert to Band Scores
        $test = $testResult->test()->with('sections.questions')->first();
        if (!$test) {
            $test = IeltsTest::with('sections.questions')->find($testResult->test_id);
        }

        $listeningTotal = 0;
        $readingTotal = 0;
        foreach ($test->sections as $section) {
            if ($section->type === 'listening') {
                $listeningTotal += $section->questions()->where('type', '!=', 'group')->count();
            }
            if ($section->type === 'reading') {
                $readingTotal += $section->questions()->where('type', '!=', 'group')->count();
            }
        }

        $listeningScore = $this->calculateBandScore($listeningRaw, $listeningTotal ?: 40);
        $readingScore = $this->calculateBandScore($readingRaw, $readingTotal ?: 40);

        // Handle Writing and Speaking Submissions for Admin Review
        $writingAnswers = $answers->filter(function($a) {
            return $a->question && $a->question->section && $a->question->section->type === 'writing';
        });

        $speakingAnswers = $answers->filter(function($a) {
            return $a->question && $a->question->section && $a->question->section->type === 'speaking';
        });

        // Create student submissions for manual evaluation
        $hasPendingEvaluation = false;

        // Process Writing Answers
        foreach ($writingAnswers as $answer) {
            StudentSubmission::create([
                'user_id' => Auth::id(),
                'test_id' => $testResult->test_id,
                'question_id' => $answer->question_id,
                'type' => 'writing',
                'content' => $answer->user_answer, // Assuming user_answer contains the essay text
                'status' => 'pending',
                'submitted_at' => now(),
            ]);
            $hasPendingEvaluation = true;
        }

        // Process Speaking Answers
        foreach ($speakingAnswers as $answer) {
            StudentSubmission::create([
                'user_id' => Auth::id(),
                'test_id' => $testResult->test_id,
                'question_id' => $answer->question_id,
                'type' => 'speaking',
                'content' => $answer->user_answer, // Assuming this is URL or text reference
                'status' => 'pending',
                'submitted_at' => now(),
            ]);
            $hasPendingEvaluation = true;
        }

        // Initial scores for manual sections are 0 until graded
        $writingScore = 0;
        $speakingScore = 0;

        // Determine final status
        $finalStatus = $hasPendingEvaluation ? 'pending_evaluation' : 'completed';

        // Calculate Overall Band Score
        // 1. Identify which sections are part of this test
        $test = $testResult->test; // Assuming relationship exists, or we load it
        if (!$test) {
            $test = IeltsTest::find($testResult->test_id);
        }
        $testSections = $test->sections()->pluck('type')->unique();

        $totalScore = 0;
        $divisor = 0;

        if ($testSections->contains('listening')) {
            $totalScore += $listeningScore;
            $divisor++;
        }
        if ($testSections->contains('reading')) {
            $totalScore += $readingScore;
            $divisor++;
        }
        if ($testSections->contains('writing')) {
            $totalScore += $writingScore;
            $divisor++;
        }
        if ($testSections->contains('speaking')) {
            $totalScore += $speakingScore;
            $divisor++;
        }

        $overallBandScore = $divisor > 0 ? ($totalScore / $divisor) : 0;

        // Round to nearest 0.5 for IELTS standard
        $overallBandScore = round($overallBandScore * 2) / 2;

        // If pending evaluation, set overall score to null until all sections are graded
        if ($finalStatus === 'pending_evaluation') {
            $overallBandScore = null;
        }

        // Update TestResult
        $testResult->update([
            'status' => $finalStatus,
            'completed_at' => Carbon::now(),
            'listening_score' => $listeningScore,
            'reading_score' => $readingScore,
            'writing_score' => $writingScore, // Will be updated after manual grading
            'speaking_score' => $speakingScore, // Will be updated after manual grading
            'overall_band_score' => $overallBandScore
        ]);

        return response()->json([
            'message' => 'Test submitted successfully',
            'results' => $testResult
        ]);
    }

    // Get results for a completed test
    public function getResults(Request $request, $testResultId)
    {
        $testResult = TestResult::with(['test', 'answers.question.section'])->where('id', $testResultId)
            ->where('user_id', Auth::id())
            ->firstOrFail();

        // Attach submissions to answers if they exist
        $submissions = StudentSubmission::where('user_id', Auth::id())
            ->where('test_id', $testResult->test_id)
            ->get()
            ->groupBy('question_id');

        // Transform answers to include submission data
        $testResult->answers->each(function($answer) use ($submissions) {
            if (isset($submissions[$answer->question_id])) {
                // Get the latest submission for this question
                $answer->submission = $submissions[$answer->question_id]->sortByDesc('created_at')->first();
            }
        });

        return response()->json($testResult);
    }

    public function listResults(Request $request)
    {
        $results = TestResult::with(['test:id,title,type'])
            ->where('user_id', Auth::id())
            ->whereIn('status', ['completed', 'graded', 'pending_evaluation'])
            ->orderBy('completed_at', 'desc')
            ->limit(100)
            ->get();

        return response()->json($results);
    }
}
