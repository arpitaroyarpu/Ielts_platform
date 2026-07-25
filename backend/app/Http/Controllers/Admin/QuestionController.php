<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Question;
use App\Models\TestSection;
use App\Traits\SystemLoggable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;

class QuestionController extends Controller
{
    use SystemLoggable;

    // Get questions for a specific section with search/filter
    public function index(Request $request)
    {
        $query = Question::query();
        
        if ($request->has('section_id')) {
            $query->where('section_id', $request->section_id);
        }

        if ($request->has('search')) {
            $query->where('content', 'like', '%' . $request->search . '%');
        }

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        // Only fetch top-level questions (parents or independent questions)
        $query->whereNull('parent_id');

        // Eager load children for group questions
        $questions = $query->with('children')
            ->orderBy('order', 'asc')
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 10);

        return response()->json($questions);
    }

    public function store(Request $request)
    {
        // Handle JSON strings from FormData
        if ($request->has('translations') && is_string($request->translations)) {
            $decoded = json_decode($request->translations, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $request->merge(['translations' => $decoded]);
            }
        }
        if ($request->has('options') && is_string($request->options)) {
            $decoded = json_decode($request->options, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $request->merge(['options' => $decoded]);
            }
        }
        if ($request->has('sub_questions') && is_string($request->sub_questions)) {
            $decoded = json_decode($request->sub_questions, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $request->merge(['sub_questions' => $decoded]);
            }
        }
        if ($request->has('correct_answer') && is_string($request->correct_answer)) {
            $decoded = json_decode($request->correct_answer, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $request->merge(['correct_answer' => $decoded]);
            }
        }

        $validator = Validator::make($request->all(), [
            'section_id' => 'required|exists:test_sections,id',
            'type' => 'required|string',
            'content' => 'required|string',
            'marks' => 'required|integer|min:0',
            'options' => 'nullable|array',
            'correct_answer' => 'nullable',
            'translations' => 'nullable|array',
            'sub_questions' => 'nullable|array',
            'parent_id' => 'nullable|exists:questions,id',
            'image' => 'nullable|image|max:5120',
            'media' => 'nullable|file|mimes:jpg,jpeg,png,webp,gif,mp3,wav,m4a,webm,mp4,mpeg|max:51200'
        ]);

        if ($validator->fails()) {
            $this->logWarning('question_validation_failed', 'Validation failed for new question', [
                'errors' => $validator->errors()->toArray(),
                'payload' => $request->except(['image'])
            ]);
            return response()->json([
                'status' => 'error',
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        return DB::transaction(function () use ($request) {
            try {
                $this->logInfo('question_creation_started', 'Attempting to create a new question', [
                    'type' => $request->type, 
                    'section_id' => $request->section_id
                ]);
                
                // Handle Media Upload (image/audio/video) via Cloudinary
                $mediaUrl = null;
                $cloudPublicId = null;
                $file = $request->file('media') ?? $request->file('image');
                if ($file) {
                    $result = Cloudinary::uploadApi()->upload($file->getRealPath(), [
                        'folder' => 'ielts/questions/'.$request->section_id,
                        'resource_type' => 'auto'
                    ]);
                    $mediaUrl = $result['secure_url'] ?? $result['url'] ?? null;
                    $cloudPublicId = $result['public_id'] ?? null;
                }

                // Check for duplicate content in same section (simple integrity check)
                // Skip duplicate check for group parents as content might be generic
                if ($request->type !== 'group') {
                    $duplicate = Question::where('section_id', $request->section_id)
                        ->where('content', $request->content)
                        ->where('parent_id', $request->parent_id)
                        ->first();

                    if ($duplicate) {
                        $this->logWarning('question_duplicate_detected', 'Duplicate question content in same section', [
                            'content' => $request->content, 
                            'section_id' => $request->section_id
                        ]);
                        throw new \Exception('A question with this exact content already exists in this section.');
                    }
                }

                $question = Question::create([
                    'section_id' => $request->section_id,
                    'parent_id' => $request->parent_id,
                    'type' => $request->type,
                    'content' => $request->content,
                    'marks' => $request->marks,
                    'options' => $request->options,
                    'correct_answer' => $request->correct_answer,
                    'translations' => $request->translations,
                    'order' => $request->order ?? 1,
                    'media_url' => $mediaUrl,
                    'cloudinary_public_id' => $cloudPublicId
                ]);

                // Handle Sub-questions if any (for group questions)
                if ($request->type === 'group' && $request->has('sub_questions')) {
                    $subQuestions = $request->sub_questions;

                    foreach ($subQuestions as $index => $subQ) {
                        Question::create([
                            'section_id' => $request->section_id,
                            'parent_id' => $question->id,
                            'type' => $subQ['type'] ?? 'mcq',
                            'content' => $subQ['content'] ?? '',
                            'marks' => $subQ['marks'] ?? 1,
                            'options' => $subQ['options'] ?? null,
                            'correct_answer' => $subQ['correct_answer'] ?? null,
                            'translations' => $subQ['translations'] ?? null,
                            'order' => $index + 1
                        ]);
                    }
                    $this->logInfo('sub_questions_created', 'Sub-questions created for group question', [
                        'count' => count($subQuestions), 
                        'parent_id' => $question->id
                    ]);
                }

                $this->logInfo('question_created', 'Question created successfully', ['id' => $question->id]);

                return response()->json([
                    'status' => 'success',
                    'message' => 'Question created successfully',
                    'question' => $question->load('children')
                ]);
            } catch (\Exception $e) {
                $this->logError('question_creation_failed', 'Failed to create question', [
                    'message' => $e->getMessage(),
                    'trace' => substr($e->getTraceAsString(), 0, 500)
                ]);
                return response()->json([
                    'status' => 'error',
                    'message' => $e->getMessage()
                ], 500);
            }
        });
    }

    public function bulkStore(Request $request)
    {
        // Handle JSON strings from FormData if any
        if ($request->has('questions') && is_string($request->questions)) {
            $decoded = json_decode($request->questions, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $request->merge(['questions' => $decoded]);
            }
        }

        $validator = Validator::make($request->all(), [
            'section_id' => 'required|exists:test_sections,id',
            'questions' => 'required|array',
            'questions.*.type' => 'required|string',
            'questions.*.content' => 'required|string',
            'questions.*.marks' => 'required|integer|min:0',
            'questions.*.options' => 'nullable|array',
            'questions.*.correct_answer' => 'nullable',
            'questions.*.translations' => 'nullable|array',
            'questions.*.sub_questions' => 'nullable|array'
        ]);

        if ($validator->fails()) {
            $this->logWarning('bulk_question_validation_failed', 'Validation failed for bulk question upload', [
                'errors' => $validator->errors()->toArray(),
                'payload' => $request->all()
            ]);
            return response()->json([
                'status' => 'error', 
                'message' => 'Validation failed', 
                'errors' => $validator->errors()
            ], 422);
        }

        return DB::transaction(function () use ($request) {
            try {
                $this->logInfo('bulk_question_creation_started', 'Attempting bulk question creation', [
                    'section_id' => $request->section_id, 
                    'count' => count($request->questions)
                ]);
                $sectionId = $request->section_id;
                $savedQuestions = [];
                $duplicatesCount = 0;

                foreach ($request->questions as $qData) {
                    // Check for duplicates
                    $duplicate = Question::where('section_id', $sectionId)
                        ->where('content', $qData['content'])
                        ->first();
                    
                    if ($duplicate) {
                        $duplicatesCount++;
                        continue; // Skip duplicates in bulk upload
                    }

                    $question = Question::create([
                        'section_id' => $sectionId,
                        'type' => $qData['type'],
                        'content' => $qData['content'],
                        'marks' => $qData['marks'],
                        'options' => $qData['options'] ?? null,
                        'correct_answer' => $qData['correct_answer'] ?? null,
                        'translations' => $qData['translations'] ?? null,
                        'order' => Question::where('section_id', $sectionId)->max('order') + 1,
                    ]);

                    // Handle Sub-Questions if present in bulk data
                    if (isset($qData['sub_questions']) && is_array($qData['sub_questions'])) {
                        foreach ($qData['sub_questions'] as $index => $subQ) {
                            Question::create([
                                'section_id' => $sectionId,
                                'parent_id' => $question->id,
                                'type' => $subQ['type'] ?? 'mcq',
                                'content' => $subQ['content'] ?? '',
                                'marks' => $subQ['marks'] ?? 1,
                                'options' => $subQ['options'] ?? null,
                                'correct_answer' => $subQ['correct_answer'] ?? null,
                                'translations' => $subQ['translations'] ?? null,
                                'order' => $index + 1
                            ]);
                        }
                    }

                    $savedQuestions[] = $question;
                }

                $this->logInfo('bulk_questions_created', 'Bulk questions created successfully', [
                    'saved_count' => count($savedQuestions), 
                    'skipped_duplicates' => $duplicatesCount
                ]);

                return response()->json([
                    'status' => 'success',
                    'message' => 'Successfully imported ' . count($savedQuestions) . ' questions',
                    'questions' => $savedQuestions
                ]);
            } catch (\Exception $e) {
                $this->logError('bulk_question_creation_failed', 'Failed to perform bulk question creation', [
                    'message' => $e->getMessage(),
                    'trace' => substr($e->getTraceAsString(), 0, 500)
                ]);
                return response()->json([
                    'status' => 'error',
                    'message' => $e->getMessage()
                ], 500);
            }
        });
    }

    public function show($id)
    {
        $question = Question::find($id);

        if (!$question) {
            return response()->json(['message' => 'Question not found'], 404);
        }

        return response()->json($question);
    }

    public function reorder(Request $request)
    {
        $request->validate([
            'section_id' => 'required|exists:test_sections,id',
            'question_ids' => 'required|array'
        ]);

        foreach ($request->question_ids as $index => $id) {
            Question::where('id', $id)
                    ->where('section_id', $request->section_id)
                    ->update(['order' => $index + 1]);
        }

        return response()->json(['message' => 'Questions reordered successfully']);
    }

    public function import(Request $request)
    {
        $request->validate([
            'section_id' => 'required|exists:test_sections,id',
            'question_ids' => 'required|array'
        ]);

        $sectionId = $request->section_id;
        $questionIds = $request->question_ids;

        $questionsToImport = Question::whereIn('id', $questionIds)->with('children')->get();
        
        $importedCount = 0;
        foreach ($questionsToImport as $q) {
            // Clone parent
            $newQ = $q->replicate();
            $newQ->section_id = $sectionId;
            $newQ->save();

            // Clone children
            foreach ($q->children as $child) {
                $newChild = $child->replicate();
                $newChild->section_id = $sectionId;
                $newChild->parent_id = $newQ->id;
                $newChild->save();
            }
            $importedCount++;
        }

        return response()->json(['message' => "$importedCount questions imported successfully"]);
    }

    public function update(Request $request, $id)
    {
        // Handle JSON strings from FormData
        if ($request->has('translations') && is_string($request->translations)) {
            $decoded = json_decode($request->translations, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $request->merge(['translations' => $decoded]);
            }
        }
        if ($request->has('options') && is_string($request->options)) {
            $decoded = json_decode($request->options, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $request->merge(['options' => $decoded]);
            }
        }
        if ($request->has('sub_questions') && is_string($request->sub_questions)) {
            $decoded = json_decode($request->sub_questions, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $request->merge(['sub_questions' => $decoded]);
            }
        }
        if ($request->has('correct_answer') && is_string($request->correct_answer)) {
            $decoded = json_decode($request->correct_answer, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $request->merge(['correct_answer' => $decoded]);
            }
        }

        $validator = Validator::make($request->all(), [
            'section_id' => 'required|exists:test_sections,id',
            'type' => 'required|string',
            'content' => 'required|string',
            'marks' => 'required|integer|min:0',
            'options' => 'nullable|array',
            'correct_answer' => 'nullable',
            'translations' => 'nullable|array',
            'sub_questions' => 'nullable|array',
            'image' => 'nullable|image|max:5120',
            'media' => 'nullable|file|mimes:jpg,jpeg,png,webp,gif,mp3,wav,m4a,webm,mp4,mpeg|max:51200'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $question = Question::find($id);

        if (!$question) {
            return response()->json(['message' => 'Question not found'], 404);
        }

        return DB::transaction(function () use ($request, $question) {
            try {
                $this->logInfo('question_update_started', 'Attempting to update question', ['id' => $question->id]);
                
                $data = $request->except(['image', 'media', 'sub_questions']); // Exclude file and nested data

                $file = $request->file('media') ?? $request->file('image');
                if ($file) {
                    // Cleanup previous Cloudinary asset if exists
                    if (!empty($question->cloudinary_public_id)) {
                        try {
                            Cloudinary::uploadApi()->destroy($question->cloudinary_public_id, ['resource_type' => 'auto']);
                        } catch (\Throwable $e) {
                            Log::warning('cloudinary_destroy_failed', ['id' => $question->cloudinary_public_id, 'error' => $e->getMessage()]);
                        }
                    }
                    $result = Cloudinary::uploadApi()->upload($file->getRealPath(), [
                        'folder' => 'ielts/questions/'.$question->section_id,
                        'resource_type' => 'auto'
                    ]);
                    $data['media_url'] = $result['secure_url'] ?? $result['url'] ?? null;
                    $data['cloudinary_public_id'] = $result['public_id'] ?? null;
                }

                $question->update($data);

                // Handle Sub-Questions Sync
                if ($request->has('sub_questions')) {
                    $subQuestions = $request->sub_questions;

                    if (is_array($subQuestions)) {
                        $existingIds = $question->children()->pluck('id')->toArray();
                        $processedIds = [];

                        foreach ($subQuestions as $index => $subQ) {
                            $subData = [
                                'section_id' => $question->section_id,
                                'parent_id' => $question->id,
                                'type' => $subQ['type'] ?? 'mcq',
                                'content' => $subQ['content'] ?? '',
                                'marks' => $subQ['marks'] ?? 1,
                                'options' => $subQ['options'] ?? null,
                                'correct_answer' => $subQ['correct_answer'] ?? null,
                                'translations' => $subQ['translations'] ?? null,
                                'order' => $index + 1
                            ];

                            if (isset($subQ['id']) && $subQ['id'] && !str_starts_with($subQ['id'], 'temp-')) {
                                $child = Question::find($subQ['id']);
                                if ($child) {
                                    $child->update($subData);
                                    $processedIds[] = $child->id;
                                }
                            } else {
                                $newChild = Question::create($subData);
                                $processedIds[] = $newChild->id;
                            }
                        }

                        // Delete sub-questions not in the updated list
                        $toDelete = array_diff($existingIds, $processedIds);
                        if (!empty($toDelete)) {
                            Question::whereIn('id', $toDelete)->delete();
                            $this->logInfo('sub_questions_deleted', 'Deleted sub-questions during sync', ['count' => count($toDelete)]);
                        }
                    }
                }

                $this->logInfo('question_updated', 'Question updated successfully', ['id' => $question->id]);

                return response()->json([
                    'status' => 'success',
                    'message' => 'Question updated successfully',
                    'question' => $question->load('children')
                ]);
            } catch (\Exception $e) {
                $this->logError('question_update_failed', 'Question update failed', [
                    'id' => $question->id,
                    'message' => $e->getMessage(),
                    'trace' => substr($e->getTraceAsString(), 0, 500)
                ]);
                return response()->json([
                    'status' => 'error',
                    'message' => $e->getMessage()
                ], 500);
            }
        });
    }

    public function bulkDestroy(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:questions,id'
        ]);

        try {
            $this->logInfo('bulk_question_deletion_started', 'Attempting bulk deletion', ['count' => count($request->ids)]);
            
            // Delete children first for each parent
            Question::whereIn('parent_id', $request->ids)->delete();
            Question::whereIn('id', $request->ids)->delete();
            
            $this->logInfo('bulk_questions_deleted', 'Bulk questions deleted successfully', ['count' => count($request->ids)]);
            return response()->json(['message' => 'Questions deleted successfully']);
        } catch (\Exception $e) {
            $this->logError('bulk_question_deletion_failed', 'Bulk deletion failed', [
                'message' => $e->getMessage()
            ]);
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to delete questions: ' . $e->getMessage()
            ], 500);
        }
    }

    public function destroy($id)
    {
        $question = Question::find($id);

        if (!$question) {
            return response()->json(['message' => 'Question not found'], 404);
        }

        try {
            $this->logInfo('question_deletion_started', 'Attempting to delete question', ['id' => $id]);
            // If it's a group question, its children will be deleted via cascading (if set up) or manually
            // Cleanup Cloudinary assets for children
            foreach ($question->children as $child) {
                if (!empty($child->cloudinary_public_id)) {
                    try {
                        Cloudinary::destroy($child->cloudinary_public_id, ['resource_type' => 'auto']);
                    } catch (\Throwable $e) {
                        Log::warning('cloudinary_destroy_failed_child', ['id' => $child->cloudinary_public_id, 'error' => $e->getMessage()]);
                    }
                }
            }
            $question->children()->delete();
            // Cleanup Cloudinary asset for parent
            if (!empty($question->cloudinary_public_id)) {
                try {
                    Cloudinary::destroy($question->cloudinary_public_id, ['resource_type' => 'auto']);
                } catch (\Throwable $e) {
                    Log::warning('cloudinary_destroy_failed_parent', ['id' => $question->cloudinary_public_id, 'error' => $e->getMessage()]);
                }
            }
            $question->delete();
            
            $this->logInfo('question_deleted', 'Question deleted successfully', ['id' => $id]);
            return response()->json(['message' => 'Question deleted successfully']);
        } catch (\Exception $e) {
            $this->logError('question_deletion_failed', 'Question deletion failed', [
                'id' => $id,
                'message' => $e->getMessage()
            ]);
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to delete question: ' . $e->getMessage()
            ], 500);
        }
    }
}
