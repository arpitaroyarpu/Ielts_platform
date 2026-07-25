<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AiRubric;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AiRubricController extends Controller
{
    public function index()
    {
        $rubrics = AiRubric::orderBy('created_at', 'desc')->get();
        return response()->json($rubrics);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'type' => 'required|in:writing_task_1,writing_task_2,speaking_part_1,speaking_part_2,speaking_part_3',
            'criteria' => 'required|array',
            'is_active' => 'boolean',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $rubric = AiRubric::create($request->all());

        return response()->json([
            'message' => 'Rubric created successfully',
            'rubric' => $rubric
        ], 201);
    }

    public function show($id)
    {
        $rubric = AiRubric::find($id);

        if (!$rubric) {
            return response()->json(['message' => 'Rubric not found'], 404);
        }

        return response()->json($rubric);
    }

    public function update(Request $request, $id)
    {
        $rubric = AiRubric::find($id);

        if (!$rubric) {
            return response()->json(['message' => 'Rubric not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'string|max:255',
            'type' => 'in:writing_task_1,writing_task_2,speaking_part_1,speaking_part_2,speaking_part_3',
            'criteria' => 'array',
            'is_active' => 'boolean',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $rubric->update($request->all());

        return response()->json([
            'message' => 'Rubric updated successfully',
            'rubric' => $rubric
        ]);
    }

    public function destroy($id)
    {
        $rubric = AiRubric::find($id);

        if (!$rubric) {
            return response()->json(['message' => 'Rubric not found'], 404);
        }

        $rubric->delete();

        return response()->json(['message' => 'Rubric deleted successfully']);
    }
}
