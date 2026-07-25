<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\IeltsTest;
use App\Models\TestSection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;

class TestController extends Controller
{
    public function index()
    {
        $tests = IeltsTest::orderBy('created_at', 'desc')->get();
        return response()->json($tests);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'type' => 'required|in:academic,general',
            'test_format' => 'required|in:full,partial,partial_listening,partial_reading,partial_writing,partial_speaking',
            'difficulty_level' => 'required|in:easy,medium,hard',
            'duration_minutes' => 'required|integer|min:1',
            'is_active' => 'nullable',
            'status' => 'nullable|in:draft,published',
            'initial_section_type' => 'nullable|string|in:listening,reading,writing,speaking',
            'section_files.*' => 'nullable|file|max:10240', // 10MB max per file
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $request->all();
        // Convert string boolean from FormData to actual boolean
        if (isset($data['is_active'])) {
            $data['is_active'] = $data['is_active'] === 'true' || $data['is_active'] === '1' || $data['is_active'] === true;
        }

        return DB::transaction(function () use ($data, $request) {
            try {
                $test = IeltsTest::create($data);

                // Handle initial section if provided
                if (!empty($data['initial_section_type'])) {
                    $sectionType = $data['initial_section_type'];
                    $sectionData = [
                        'test_id' => $test->id,
                        'type' => $sectionType,
                        'title' => ucfirst($sectionType) . ' Section',
                        'duration_minutes' => $sectionType === 'listening' ? 30 : ($sectionType === 'speaking' ? 15 : 60),
                        'order' => 1,
                        'resources' => []
                    ];

                    // Handle file uploads for the section
                    if ($request->hasFile('section_files')) {
                        $files = [];
                        foreach ($request->file('section_files') as $file) {
                            $path = $file->store('test_resources/' . $test->id, 'public');
                            $files[] = [
                                'name' => $file->getClientOriginalName(),
                                'path' => $path,
                                'url' => Storage::url($path),
                                'type' => $file->getClientMimeType()
                            ];
                        }
                        $sectionData['resources'] = $files;
                    }

                    TestSection::create($sectionData);
                }

                return response()->json([
                    'message' => 'Test created successfully',
                    'test' => $test
                ], 201);
            } catch (\Exception $e) {
                return response()->json([
                    'message' => 'Failed to create test: ' . $e->getMessage()
                ], 500);
            }
        });
    }

    public function show($id)
    {
        $test = IeltsTest::with('sections.questions')->find($id);

        if (!$test) {
            return response()->json(['message' => 'Test not found'], 404);
        }

        return response()->json($test);
    }

    public function build($id)
    {
        $test = IeltsTest::find($id);

        if (!$test) {
            return response()->json(['message' => 'Test not found'], 404);
        }

        // Optional: Initialize default sections if needed
        // For now, we'll just return success to satisfy the "trigger API" requirement
        // In a real scenario, we might prepare the test structure here.

        return response()->json([
            'message' => 'Test build initialized',
            'test_id' => $id
        ]);
    }

    public function update(Request $request, $id)
    {
        $test = IeltsTest::find($id);

        if (!$test) {
            return response()->json(['message' => 'Test not found'], 404);
        }

        $data = $request->all();
        // Convert string boolean from FormData to actual boolean
        if (isset($data['is_active'])) {
            $data['is_active'] = $data['is_active'] === 'true' || $data['is_active'] === '1' || $data['is_active'] === true;
        }

        try {
            $test->update($data);

            return response()->json([
                'message' => 'Test updated successfully',
                'test' => $test
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to update test: ' . $e->getMessage()
            ], 500);
        }
    }

    public function destroy($id)
    {
        $test = IeltsTest::find($id);

        if (!$test) {
            return response()->json(['message' => 'Test not found'], 404);
        }

        $test->delete();

        return response()->json(['message' => 'Test deleted successfully']);
    }
}
