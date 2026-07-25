<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AnnouncementController extends Controller
{
    public function index(Request $request)
    {
        $query = Announcement::with('creator:id,full_name');

        if ($request->has('target')) {
            $query->where('target_audience', $request->target);
        }

        $announcements = $query->orderBy('created_at', 'desc')->paginate(10);
        return response()->json($announcements);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'body' => 'required|string',
            'target_audience' => 'required|in:all,students,batch,admins',
            'target_id' => 'nullable|required_if:target_audience,batch',
            'published_at' => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $announcement = Announcement::create([
            'title' => $request->title,
            'body' => $request->body,
            'target_audience' => $request->target_audience,
            'target_id' => $request->target_id,
            'published_at' => $request->published_at ?? now(),
            'created_by' => $request->user()->id,
        ]);

        return response()->json(['message' => 'Announcement created successfully', 'data' => $announcement], 201);
    }

    public function show($id)
    {
        $announcement = Announcement::with('creator:id,full_name')->find($id);
        if (!$announcement) {
            return response()->json(['message' => 'Announcement not found'], 404);
        }
        return response()->json($announcement);
    }

    public function update(Request $request, $id)
    {
        $announcement = Announcement::find($id);
        if (!$announcement) {
            return response()->json(['message' => 'Announcement not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|required|string|max:255',
            'body' => 'sometimes|required|string',
            'target_audience' => 'sometimes|required|in:all,students,batch,admins',
            'target_id' => 'nullable',
            'published_at' => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $announcement->update($request->all());

        return response()->json(['message' => 'Announcement updated successfully', 'data' => $announcement]);
    }

    public function destroy($id)
    {
        $announcement = Announcement::find($id);
        if (!$announcement) {
            return response()->json(['message' => 'Announcement not found'], 404);
        }

        $announcement->delete();

        return response()->json(['message' => 'Announcement deleted successfully']);
    }

    public function studentIndex(Request $request)
    {
        // Logic to fetch announcements relevant to the student
        // For now, fetch 'all' and 'students'
        // In a real app, you'd check batch membership too
        
        $announcements = Announcement::whereIn('target_audience', ['all', 'students'])
            ->where('published_at', '<=', now())
            ->with('creator:id,full_name')
            ->orderBy('published_at', 'desc')
            ->paginate(10);

        return response()->json($announcements);
    }
}
