<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\IeltsTest;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        // 1. Basic Stats
        $stats = [
            'total_users' => User::count(),
            'total_tests' => IeltsTest::count(),
            'total_instructors' => User::where('role', 'instructor')->count(),
            'total_students' => User::where('role', 'student')->count(),
        ];

        // 2. Chart Data: User Registrations (Last 6 Months)
        // Group by Month
        $chartData = User::select(
            DB::raw('COUNT(*) as count'), 
            DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month_year'),
            DB::raw('DATE_FORMAT(created_at, "%b") as month_name')
        )
        ->where('created_at', '>=', Carbon::now()->subMonths(6))
        ->groupBy('month_year', 'month_name')
        ->orderBy('month_year', 'asc')
        ->get();

        // 3. Recent Users
        $recentUsers = User::latest()
            ->take(5)
            ->get(['id', 'full_name', 'email', 'role', 'created_at', 'profile_picture_url']);

        // 4. Recent Activity Logs (if table has data)
        // Ensure ActivityLog model works or handle empty
        try {
            $logs = ActivityLog::with('user:id,full_name')
                ->latest()
                ->take(5)
                ->get();
        } catch (\Exception $e) {
            $logs = [];
        }

        return response()->json([
            'stats' => $stats,
            'chart_data' => $chartData,
            'recent_users' => $recentUsers,
            'logs' => $logs
        ]);
    }
}
