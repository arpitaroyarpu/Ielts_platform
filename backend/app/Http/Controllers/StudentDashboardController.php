<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\TestResult;
use App\Models\IeltsTest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class StudentDashboardController extends Controller
{
    public function index()
    {
        $userId = Auth::id();

        // 1. Stats
        $completedTests = TestResult::where('user_id', $userId)
            ->whereIn('status', ['completed', 'graded', 'pending_evaluation'])
            ->count();

        $averageBandScore = TestResult::where('user_id', $userId)
            ->whereIn('status', ['completed', 'graded'])
            ->where('overall_band_score', '>', 0) // Ensure we don't average 0s if any exist
            ->avg('overall_band_score');

        // 2. Calculate hours practiced (actual time spent)
        $completedResults = TestResult::where('user_id', $userId)
            ->whereIn('status', ['completed', 'graded', 'pending_evaluation']) // Include pending eval as they spent time on it
            ->whereNotNull('completed_at')
            ->get();

        $totalSeconds = 0;
        foreach ($completedResults as $result) {
            if ($result->created_at && $result->completed_at) {
                // Ensure we get a positive difference
                $totalSeconds += abs($result->completed_at->diffInSeconds($result->created_at));
            }
        }
        
        $hoursPracticed = round($totalSeconds / 3600, 1);

        // 3. Pending / In Progress Tests (To Resume)
        $pendingTests = TestResult::where('user_id', $userId)
            ->where('status', 'in_progress')
            ->with('test')
            ->orderBy('updated_at', 'desc')
            ->get();

        // 4. Recent Activity
        $recentActivity = TestResult::where('user_id', $userId)
            ->whereIn('status', ['completed', 'graded', 'pending_evaluation'])
            ->with('test')
            ->orderBy('completed_at', 'desc')
            ->take(5)
            ->get();

        $completedDates = TestResult::where('user_id', $userId)
            ->whereIn('status', ['completed', 'graded', 'pending_evaluation'])
            ->whereNotNull('completed_at')
            ->orderBy('completed_at', 'desc')
            ->pluck('completed_at')
            ->map(fn ($dt) => Carbon::parse($dt)->startOfDay()->toDateString())
            ->unique()
            ->values();

        $streak = 0;
        $cursor = Carbon::now()->startOfDay();
        $datesSet = $completedDates->flip();
        while ($datesSet->has($cursor->toDateString())) {
            $streak++;
            $cursor->subDay();
        }

        $weekStart = Carbon::now()->startOfWeek();
        $weeklyRankRow = DB::table('test_results')
            ->select('user_id', DB::raw('AVG(overall_band_score) as avg_score'))
            ->whereIn('status', ['completed', 'graded'])
            ->whereNotNull('completed_at')
            ->where('completed_at', '>=', $weekStart)
            ->groupBy('user_id')
            ->orderByDesc('avg_score')
            ->get();

        $weeklyRank = null;
        foreach ($weeklyRankRow as $idx => $row) {
            if ((string) $row->user_id === (string) $userId) {
                $weeklyRank = $idx + 1;
                break;
            }
        }

        $leaderboard = DB::table('test_results')
            ->join('users', 'users.id', '=', 'test_results.user_id')
            ->select(
                'test_results.user_id',
                'users.full_name',
                DB::raw('AVG(test_results.overall_band_score) as avg_score')
            )
            ->whereIn('test_results.status', ['completed', 'graded'])
            ->whereNotNull('test_results.completed_at')
            ->where('test_results.completed_at', '>=', $weekStart)
            ->groupBy('test_results.user_id', 'users.full_name')
            ->orderByDesc('avg_score')
            ->limit(5)
            ->get()
            ->map(function ($row) {
                return [
                    'name' => $row->full_name ?: 'Student',
                    'score' => round((float) $row->avg_score, 1),
                ];
            });

        $sectionTypes = ['listening', 'reading', 'writing', 'speaking'];
        $sectionPerformance = [];
        foreach ($sectionTypes as $type) {
            $field = $type . '_score';
            $best = TestResult::where('user_id', $userId)->where($field, '>', 0)->max($field);
            $current = TestResult::where('user_id', $userId)->where($field, '>', 0)->orderBy('completed_at', 'desc')->value($field);
            $count = TestResult::where('user_id', $userId)->where($field, '>', 0)->count();
            $sectionPerformance[$type] = [
                'current' => $current !== null ? (float) $current : null,
                'best' => $best !== null ? (float) $best : null,
                'tests' => (int) $count,
            ];
        }

        $focusType = 'listening';
        $focusValue = null;
        foreach ($sectionTypes as $type) {
            $current = $sectionPerformance[$type]['current'];
            if ($current === null) continue;
            if ($focusValue === null || $current < $focusValue) {
                $focusValue = $current;
                $focusType = $type;
            }
        }

        $target = 7.0;
        $currentOverall = is_numeric($averageBandScore) ? (float) $averageBandScore : null;
        $delta = $currentOverall !== null ? max(0, $target - $currentOverall) : null;

        // 5. Recommended Tests (Tests not yet attempted)
        $attemptedTestIds = TestResult::where('user_id', $userId)->pluck('test_id');
        
        $recommendedTests = IeltsTest::whereNotIn('id', $attemptedTestIds)
            ->where('is_active', true)
            ->take(5)
            ->get();

        // If user has taken all tests, maybe show tests with low scores?
        if ($recommendedTests->isEmpty()) {
             $recommendedTests = IeltsTest::where('is_active', true)
                ->inRandomOrder()
                ->take(5)
                ->get();
        }

        return response()->json([
            'meta' => [
                'updated_at' => Carbon::now()->toIso8601String(),
            ],
            'stats' => [
                'completed_tests' => $completedTests,
                'average_band_score' => $averageBandScore ? number_format($averageBandScore, 1) : 'N/A',
                'hours_practiced' => $hoursPracticed,
                'next_goal' => $target,
                'day_streak' => $streak,
                'weekly_rank' => $weeklyRank,
                'exam_type' => 'academic',
                'days_to_exam' => 0
            ],
            'target' => [
                'current' => $currentOverall,
                'target' => $target,
                'delta' => $delta
            ],
            'today_focus' => [
                'module' => $focusType,
                'current' => $focusValue,
                'practice_url' => '/tests?module=' . $focusType
            ],
            'section_performance' => $sectionPerformance,
            'leaderboard' => $leaderboard,
            'pending_tests' => $pendingTests,
            'recent_activity' => $recentActivity,
            'recommended_tests' => $recommendedTests
        ]);
    }
}
