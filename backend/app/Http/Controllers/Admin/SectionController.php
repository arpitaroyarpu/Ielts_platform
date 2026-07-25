<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TestSection;
use App\Models\IeltsTest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;
use Illuminate\Support\Facades\Log;

class SectionController extends Controller
{
    // Get sections for a specific test
    public function index(Request $request)
    {
        $query = TestSection::withCount(['allQuestions as questions_count' => function($q) {
            $q->where('type', '!=', 'group');
        }]);
        
        if ($request->has('test_id')) {
            $query->where('test_id', $request->test_id);
        }

        $sections = $query->orderBy('order', 'asc')->get();
        return response()->json($sections);
    }

    public function store(Request $request)
    {
        $validationRules = [
            'test_id' => 'required|exists:ielts_tests,id',
            'type' => 'required|in:listening,reading,writing,speaking',
            'title' => 'required|string|max:255',
            'duration_minutes' => 'required|integer|min:1',
            'total_marks' => 'required|integer|min:0',
            'content' => 'nullable|string',
            'order' => [
                'required',
                'integer',
                Rule::unique('test_sections')->where(function ($query) use ($request) {
                    return $query->where('test_id', $request->test_id)
                                 ->where('type', $request->type);
                })
            ],
        ];

        // Add section-specific validation
        if ($request->type === 'listening') {
            $validationRules['files'] = 'nullable|array';
            $validationRules['files.*'] = 'file|mimes:mp3,wav,m4a,mpeg|max:20480'; // 20MB audio files, added mpeg
        } elseif (in_array($request->type, ['reading', 'writing'])) {
            $validationRules['files'] = 'nullable|array';
            $validationRules['files.*'] = 'file|mimes:doc,docx,txt,pdf|max:10240'; // 10MB docs
        }

        $validator = Validator::make($request->all(), $validationRules);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        // Enforce section limits based on test format
        $test = IeltsTest::findOrFail($request->test_id);
        $sectionCount = TestSection::where('test_id', $test->id)->count();

        // Standard IELTS limits: Listening (4), Reading (3), Writing (2), Speaking (3)
        // Full Test Total: 12 sections. Partial Test: Max 4 sections (enough for any single module)
        if (str_starts_with($test->test_format, 'partial') && $sectionCount >= 4) {
            return response()->json([
                'message' => 'Partial tests are limited to 4 sections (1 module) only.'
            ], 422);
        }

        if ($test->test_format === 'full' && $sectionCount >= 12) {
            return response()->json([
                'message' => 'Full IELTS tests are limited to 12 sections total.'
            ], 422);
        }

        $data = $request->only(['test_id', 'type', 'title', 'instructions', 'duration_minutes', 'total_marks', 'order', 'content']);

        // Handle file uploads
        if ($request->hasFile('files')) {
            $resources = [];
            $files = is_array($request->file('files')) ? $request->file('files') : [$request->file('files')];

            foreach ($files as $file) {
                try {
                    $result = Cloudinary::uploadApi()->upload($file->getRealPath(), [
                        'folder' => 'ielts/sections/'.$request->type.'/'.$request->test_id,
                        'resource_type' => ($request->type === 'listening' ? 'video' : 'auto')
                    ]);
                    $resources[] = $result['secure_url'] ?? $result['url'] ?? null;
                } catch (\Throwable $e) {
                    Log::warning('cloudinary_upload_failed_store', [
                        'error' => $e->getMessage()
                    ]);
                    $path = $file->store('section_resources', 'public');
                    $resources[] = '/storage/' . $path;
                }
            }
            $data['resources'] = $resources;
        }

        $section = TestSection::create($data);

        return response()->json([
            'message' => 'Section created successfully',
            'section' => $section
        ], 201);
    }

    public function show($id)
    {
        $section = TestSection::with('questions')->find($id);

        if (!$section) {
            return response()->json(['message' => 'Section not found'], 404);
        }

        return response()->json($section);
    }

    public function update(Request $request, $id)
    {
        $section = TestSection::find($id);

        if (!$section) {
            return response()->json(['message' => 'Section not found'], 404);
        }

        $validationRules = [
            'test_id' => 'sometimes|required|exists:ielts_tests,id',
            'type' => 'sometimes|required|in:listening,reading,writing,speaking',
            'title' => 'sometimes|required|string|max:255',
            'duration_minutes' => 'sometimes|required|integer|min:1',
            'total_marks' => 'sometimes|required|integer|min:0',
            'content' => 'nullable|string',
            'order' => [
                'sometimes',
                'required',
                'integer',
                Rule::unique('test_sections')->where(function ($query) use ($request, $section) {
                    return $query->where('test_id', $request->test_id ?? $section->test_id)
                                 ->where('type', $request->type ?? $section->type);
                })->ignore($id)
            ],
        ];

        if ($request->type === 'listening' || $section->type === 'listening') {
            $validationRules['files'] = 'nullable|array';
            $validationRules['files.*'] = 'file|mimes:mp3,wav,m4a,mpeg,mpga,aac,webm|max:51200'; // Increased to 50MB and added more mimes
        } elseif (in_array($request->type ?? $section->type, ['reading', 'writing'])) {
            $validationRules['files'] = 'nullable|array';
            $validationRules['files.*'] = 'file|mimes:doc,docx,txt,pdf,jpg,jpeg,png|max:10240';
        }

        $validator = Validator::make($request->all(), $validationRules);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $data = $request->except(['files', '_method']);

        // Handle file uploads
        if ($request->hasFile('files')) {
            $resources = $section->resources ?? [];
            if (is_string($resources)) {
                $resources = json_decode($resources, true) ?? [];
            }
            
            $files = is_array($request->file('files')) ? $request->file('files') : [$request->file('files')];
            $resources = []; 

            foreach ($files as $file) {
                try {
                    $result = Cloudinary::uploadApi()->upload($file->getRealPath(), [
                        'folder' => 'ielts/sections/'.($request->type ?? $section->type).'/'.$section->test_id,
                        'resource_type' => (($request->type ?? $section->type) === 'listening' ? 'video' : 'auto')
                    ]);
                    $resources[] = $result['secure_url'] ?? $result['url'] ?? null;
                } catch (\Throwable $e) {
                    Log::warning('cloudinary_upload_failed_update', [
                        'error' => $e->getMessage()
                    ]);
                    $path = $file->store('section_resources', 'public');
                    $resources[] = '/storage/' . $path;
                }
            }
            $data['resources'] = $resources;
        }

        $section->update($data);

        $section->loadCount(['allQuestions as questions_count' => function($q) {
            $q->where('type', '!=', 'group');
        }]);

        return response()->json([
            'message' => 'Section updated successfully',
            'section' => $section
        ]);
    }

    public function destroy($id)
    {
        $section = TestSection::find($id);

        if (!$section) {
            return response()->json(['message' => 'Section not found'], 404);
        }

        $section->delete();

        return response()->json(['message' => 'Section deleted successfully']);
    }
}
