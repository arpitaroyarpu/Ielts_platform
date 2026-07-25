<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TestResult;
use App\Models\IeltsTest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ResultController extends Controller
{
    // Get all results with filtering
    public function index(Request $request)
    {
        $query = TestResult::with(['user', 'test']);

        if ($request->has('test_id') && $request->test_id) {
            $query->where('test_id', $request->test_id);
        }

        if ($request->has('user_id') && $request->user_id) {
            $query->where('user_id', $request->user_id);
        }

        if ($request->has('status') && $request->status) {
            $query->where('status', $request->status);
        }

        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->whereHas('user', function($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            })->orWhereHas('test', function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%");
            });
        }

        $results = $query->orderBy('completed_at', 'desc')->paginate(15);
        return response()->json($results);
    }

    // Get analytics data
    public function analytics()
    {
        // 1. Average Band Score Distribution
        $scoreDistribution = TestResult::where('status', 'completed')
            ->select('overall_band_score', DB::raw('count(*) as count'))
            ->groupBy('overall_band_score')
            ->orderBy('overall_band_score')
            ->get();

        // 2. Section Averages
        $sectionAverages = TestResult::where('status', 'completed')
            ->select(
                DB::raw('AVG(listening_score) as avg_listening'),
                DB::raw('AVG(reading_score) as avg_reading'),
                DB::raw('AVG(writing_score) as avg_writing'),
                DB::raw('AVG(speaking_score) as avg_speaking'),
                DB::raw('AVG(overall_band_score) as avg_overall')
            )
            ->first();

        // 3. Recent Performance (Last 6 months)
        $monthlyPerformance = TestResult::where('status', 'completed')
            ->where('completed_at', '>=', now()->subMonths(6))
            ->select(
                DB::raw("DATE_FORMAT(completed_at, '%Y-%m') as month"),
                DB::raw('AVG(overall_band_score) as avg_score'),
                DB::raw('COUNT(*) as total_tests')
            )
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        // 4. Test Popularity (Top 5 tests)
        $testPopularity = TestResult::where('status', 'completed')
            ->select('test_id', DB::raw('count(*) as total_attempts'))
            ->with('test:id,title')
            ->groupBy('test_id')
            ->orderByDesc('total_attempts')
            ->limit(5)
            ->get()
            ->map(function ($item) {
                return [
                    'test_title' => $item->test ? $item->test->title : 'Unknown Test',
                    'attempts' => $item->total_attempts
                ];
            });

        return response()->json([
            'score_distribution' => $scoreDistribution,
            'section_averages' => $sectionAverages,
            'monthly_performance' => $monthlyPerformance,
            'test_popularity' => $testPopularity
        ]);
    }

    public function show($id)
    {
        $result = TestResult::with(['user', 'test', 'answers.question.section'])->find($id);

        if (!$result) {
            return response()->json(['message' => 'Result not found'], 404);
        }

        // Attach submissions to answers if they exist
        $submissions = \App\Models\StudentSubmission::where('user_id', $result->user_id)
            ->where('test_id', $result->test_id)
            ->get()
            ->groupBy('question_id');

        // Transform answers to include submission data
        $result->answers->each(function($answer) use ($submissions) {
            if (isset($submissions[$answer->question_id])) {
                // Get the latest submission for this question
                $answer->submission = $submissions[$answer->question_id]->sortByDesc('created_at')->first();
            }
        });

        return response()->json($result);
    }
}
