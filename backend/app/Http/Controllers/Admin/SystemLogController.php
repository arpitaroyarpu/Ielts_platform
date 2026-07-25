<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SystemLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SystemLogController extends Controller
{
    public function index(Request $request)
    {
        $query = SystemLog::with('user')->orderBy('created_at', 'desc');

        if ($request->has('level') && $request->level !== 'all') {
            $query->where('level', $request->level);
        }

        if ($request->has('event') && $request->event !== 'all') {
            $query->where('event', $request->event);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('message', 'like', "%{$search}%")
                  ->orWhere('event', 'like', "%{$search}%");
            });
        }

        return response()->json($query->paginate($request->get('per_page', 20)));
    }

    public function stats()
    {
        return response()->json([
            'total_errors' => SystemLog::where('level', 'error')->count(),
            'total_warnings' => SystemLog::where('level', 'warning')->count(),
            'recent_errors' => SystemLog::where('level', 'error')->orderBy('created_at', 'desc')->limit(5)->get(),
            'events_summary' => SystemLog::select('event', DB::raw('count(*) as count'))
                ->groupBy('event')
                ->orderBy('count', 'desc')
                ->limit(10)
                ->get()
        ]);
    }
}
