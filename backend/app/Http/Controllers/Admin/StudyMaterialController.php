<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StudyMaterial;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class StudyMaterialController extends Controller
{
    public function index(Request $request)
    {
        $query = StudyMaterial::query();

        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->has('category') && $request->category) {
            $query->where('category', $request->category);
        }

        if ($request->has('type') && $request->type) {
            $query->where('type', $request->type);
        }

        $materials = $query->orderBy('created_at', 'desc')->paginate(10);
        return response()->json($materials);
    }

    public function publicIndex(Request $request)
    {
        $query = StudyMaterial::query()->where('is_active', true);

        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->has('category') && $request->category) {
            $query->where('category', $request->category);
        }

        if ($request->has('type') && $request->type) {
            $query->where('type', $request->type);
        }

        $materials = $query->orderBy('created_at', 'desc')->paginate(10);
        return response()->json($materials);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'type' => 'required|in:pdf,video,article,lesson_plan,audio',
            'category' => 'required|string',
            'file' => 'nullable|file|max:51200', // Max 50MB
            'url' => 'nullable|url',
            'is_active' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $request->only(['title', 'type', 'category', 'description', 'url']);
        $data['is_active'] = $request->input('is_active', true); // Default to true if not provided

        if ($request->hasFile('file')) {
            $path = $request->file('file')->store('materials', 'public');
            $data['file_path'] = '/storage/' . $path;
        }

        $material = StudyMaterial::create($data);

        return response()->json(['message' => 'Study material created successfully', 'data' => $material], 201);
    }

    public function show($id)
    {
        $material = StudyMaterial::find($id);
        if (!$material) {
            return response()->json(['message' => 'Material not found'], 404);
        }
        return response()->json($material);
    }

    public function update(Request $request, $id)
    {
        $material = StudyMaterial::find($id);
        if (!$material) {
            return response()->json(['message' => 'Material not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|required|string|max:255',
            'type' => 'sometimes|required|in:pdf,video,article,lesson_plan,audio',
            'category' => 'sometimes|required|string',
            'file' => 'nullable|file|max:51200',
            'url' => 'nullable|url',
            'is_active' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $request->only(['title', 'type', 'category', 'description', 'url']);
        if ($request->has('is_active')) {
             $data['is_active'] = $request->boolean('is_active');
        }

        if ($request->hasFile('file')) {
            // Delete old file if exists
            if ($material->file_path) {
                $oldPath = str_replace('/storage/', '', $material->file_path);
                Storage::disk('public')->delete($oldPath);
            }
            
            $path = $request->file('file')->store('materials', 'public');
            $data['file_path'] = '/storage/' . $path;
        }

        $material->update($data);

        return response()->json(['message' => 'Study material updated successfully', 'data' => $material]);
    }

    public function destroy($id)
    {
        $material = StudyMaterial::find($id);
        if (!$material) {
            return response()->json(['message' => 'Material not found'], 404);
        }

        if ($material->file_path) {
            $oldPath = str_replace('/storage/', '', $material->file_path);
            Storage::disk('public')->delete($oldPath);
        }

        $material->delete();

        return response()->json(['message' => 'Study material deleted successfully']);
    }
}
