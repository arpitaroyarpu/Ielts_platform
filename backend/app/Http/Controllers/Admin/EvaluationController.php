<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StudentSubmission;
use App\Models\TestResult;
use App\Models\Answer;
use App\Notifications\TestGraded;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;

class EvaluationController extends Controller
{
    // Get submissions queue (pending/processing)
    public function index(Request $request)
    {
        $query = StudentSubmission::with(['user', 'test', 'question']);
            
        // Default to pending if no status is provided, unless specific statuses are requested
        if ($request->has('status')) {
            $statuses = explode(',', $request->status);
            $query->whereIn('status', $statuses);
        } else {
            // Default behavior: show pending and processing
            $query->whereIn('status', ['pending', 'processing']);
        }
            
        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        $submissions = $query->orderBy('submitted_at', 'desc')->get();
        return response()->json($submissions);
    }

    // Submit evaluation (Human)
    public function store(Request $request, $id)
    {
        $submission = StudentSubmission::find($id);

        if (!$submission) {
            return response()->json(['message' => 'Submission not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'human_score' => 'required|numeric|min:0|max:9',
            'human_feedback' => 'required|array',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        // 1. Update StudentSubmission
        $submission->update([
            'human_score' => $request->human_score,
            'human_feedback' => $request->human_feedback,
            'status' => 'evaluated',
            'examiner_id' => Auth::id(),
            'evaluated_at' => now(),
        ]);

        // 2. Find and Update the Linked Answer and TestResult
        // We find the TestResult that is pending_evaluation for this user and test
        // Ideally we should have passed test_result_id to StudentSubmission, but we try to find it here
        $testResult = TestResult::where('user_id', $submission->user_id)
            ->where('test_id', $submission->test_id)
            ->whereIn('status', ['pending_evaluation', 'completed']) // Could be completed if partially graded
            ->latest()
            ->first();

        if ($testResult) {
            // Update the specific Answer
            $answer = Answer::where('test_result_id', $testResult->id)
                ->where('question_id', $submission->question_id)
                ->first();

            if ($answer) {
                $answer->update([
                    'score_awarded' => $request->human_score,
                    'is_correct' => true // Mark as valid/graded
                ]);
            }

            // 3. Recalculate Section Scores and Overall Status
            $this->recalculateTestResult($testResult);
        }

        return response()->json([
            'message' => 'Evaluation submitted successfully',
            'submission' => $submission
        ]);
    }

    private function recalculateTestResult(TestResult $testResult)
    {
        // Get all answers with questions and sections
        $answers = $testResult->answers()->with('question.section')->get();

        // Recalculate Writing Score
        $writingAnswers = $answers->where('question.section.type', 'writing');
        $writingScore = $writingAnswers->count() > 0 ? $writingAnswers->avg('score_awarded') : 0; // Simple avg or sum based on logic

        // Recalculate Speaking Score
        $speakingAnswers = $answers->where('question.section.type', 'speaking');
        $speakingScore = $speakingAnswers->count() > 0 ? $speakingAnswers->avg('score_awarded') : 0;

        // Check if there are any remaining pending submissions for this test attempt
        // We check if we have any StudentSubmissions for this user/test that are NOT evaluated yet
        // This is a bit loose without test_result_id, but assumes chronological order
        $pendingCount = StudentSubmission::where('user_id', $testResult->user_id)
            ->where('test_id', $testResult->test_id)
            ->where('status', 'pending')
            ->count();

        $status = $pendingCount === 0 ? 'graded' : 'pending_evaluation';
        
        // Calculate Overall Band Score based on actual test sections
        $test = $testResult->test; // Assuming relationship exists
        if (!$test) {
            $test = \App\Models\IeltsTest::find($testResult->test_id);
        }
        $testSections = $test->sections()->pluck('type')->unique();
        
        $totalScore = 0;
        $divisor = 0;

        if ($testSections->contains('listening')) {
            $totalScore += $testResult->listening_score;
            $divisor++;
        }
        if ($testSections->contains('reading')) {
            $totalScore += $testResult->reading_score;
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

        $testResult->update([
            'writing_score' => $writingScore,
            'speaking_score' => $speakingScore,
            'status' => $status,
            'overall_band_score' => $overallBandScore
        ]);

        // 4. Notify student if test is fully graded
        if ($status === 'graded') {
            $testResult->user->notify(new TestGraded($testResult));
        }
    }

    // Trigger AI Evaluation (Placeholder)
    public function triggerAiEvaluation($id)
    {
        // Feature disabled: No random scores.
        return response()->json([
            'message' => 'AI Analysis is currently under development.',
            'status' => 'pending'
        ]);
    }
}
