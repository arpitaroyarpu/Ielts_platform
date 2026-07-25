<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\IeltsTest;

class StudentTestController extends Controller
{
    public function index(Request $request)
    {
        $query = IeltsTest::where('is_active', true)
            ->where('status', 'published');

        // Filter by test type (academic/general)
        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        // Filter by difficulty level
        if ($request->has('difficulty_level')) {
            $query->where('difficulty_level', $request->difficulty_level);
        }

        // Filter by test format (full_test or section_practice)
        if ($request->has('test_format')) {
            $query->where('test_format', $request->test_format);
        }

        $tests = $query->with('sections:id,test_id,type')->latest()->get();

        // Filter by section type if specified (for section practice)
        if ($request->has('section_type')) {
            $sectionType = $request->section_type;
            $tests = $tests->filter(function ($test) use ($sectionType) {
                $sectionTypes = $test->sections->pluck('type')->toArray();
                // For section practice, return tests with ONLY the specified section type
                if ($test->test_format === 'section_practice') {
                    return count($sectionTypes) === 1 && in_array($sectionType, $sectionTypes);
                }
                return false;
            })->values();
        }

        // Filter full tests - tests that have all 4 sections
        if ($request->has('is_full_test') && $request->boolean('is_full_test')) {
            $tests = $tests->filter(function ($test) {
                $sectionTypes = $test->sections->pluck('type')->toArray();
                $hasAllSections = 
                    in_array('listening', $sectionTypes) &&
                    in_array('reading', $sectionTypes) &&
                    in_array('writing', $sectionTypes) &&
                    in_array('speaking', $sectionTypes);
                
                // Full test should have all 4 sections
                return $hasAllSections;
            })->values();
        }

        return response()->json($tests);
    }

    public function show($id)
    {
        $test = IeltsTest::with(['sections.questions'])->findOrFail($id);
        
        // Hide sensitive data like correct answers if needed, 
        // but frontend needs to know structure. 
        // For TestDetail page, we might not need questions yet, just structure.
        // For TestTaker, we need questions but maybe not correct answers.
        
        $test->makeHidden(['sections.questions.correct_answer', 'sections.questions.explanation']);
        
        return response()->json($test);
    }
}
