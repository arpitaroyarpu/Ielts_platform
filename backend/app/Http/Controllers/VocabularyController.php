<?php

namespace App\Http\Controllers;

use App\Models\Vocabulary;
use Illuminate\Http\Request;

class VocabularyController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Vocabulary::query();

        if ($request->has('category') && $request->category !== 'All') {
            $query->where('category', $request->category);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('word', 'like', "%{$search}%")
                  ->orWhere('definition', 'like', "%{$search}%");
            });
        }

        $vocabularies = $query->orderBy('word', 'asc')->get();

        return response()->json($vocabularies);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'word' => 'required|string|max:255',
            'phonetic' => 'nullable|string|max:255',
            'type' => 'required|string|max:255',
            'definition' => 'required|string',
            'example' => 'nullable|string',
            'synonyms' => 'nullable|array',
            'category' => 'required|string|max:255',
            'audio_url' => 'nullable|string|max:255',
        ]);

        $vocabulary = Vocabulary::create($validated);

        return response()->json($vocabulary, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Vocabulary $vocabulary)
    {
        return response()->json($vocabulary);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Vocabulary $vocabulary)
    {
        $validated = $request->validate([
            'word' => 'required|string|max:255',
            'phonetic' => 'nullable|string|max:255',
            'type' => 'required|string|max:255',
            'definition' => 'required|string',
            'example' => 'nullable|string',
            'synonyms' => 'nullable|array',
            'category' => 'required|string|max:255',
            'audio_url' => 'nullable|string|max:255',
        ]);

        $vocabulary->update($validated);

        return response()->json($vocabulary);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Vocabulary $vocabulary)
    {
        $vocabulary->delete();

        return response()->json(['message' => 'Vocabulary deleted successfully']);
    }
}
