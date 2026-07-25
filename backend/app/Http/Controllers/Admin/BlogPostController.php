<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class BlogPostController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = BlogPost::query();

        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('content', 'like', "%{$search}%");
            });
        }
        
        if ($request->has('category') && $request->category) {
            $query->where('category', $request->category);
        }

        // For public API calls (if needed) we might filter by is_published
        if ($request->has('published_only') && $request->published_only) {
            $query->where('is_published', true);
        }

        $posts = $query->orderBy('created_at', 'desc')->paginate(10);
        return response()->json($posts);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'excerpt' => 'required|string|max:500',
            'category' => 'required|string',
            'image_file' => 'nullable|image|max:2048', // Max 2MB
            'read_time' => 'nullable|string',
            'is_published' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $request->only(['title', 'content', 'excerpt', 'category', 'read_time']);
        $data['slug'] = Str::slug($data['title']);
        $data['is_published'] = $request->input('is_published', true);
        $data['published_at'] = $data['is_published'] ? now() : null;

        if ($request->hasFile('image_file')) {
            $path = $request->file('image_file')->store('blog_images', 'public');
            $data['image'] = '/storage/' . $path;
        } elseif ($request->has('image_url') && $request->image_url) {
             $data['image'] = $request->image_url;
        }

        $post = BlogPost::create($data);

        return response()->json($post, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $post = BlogPost::find($id);
        if (!$post) {
            return response()->json(['message' => 'Post not found'], 404);
        }
        return response()->json($post);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $post = BlogPost::find($id);
        if (!$post) {
            return response()->json(['message' => 'Post not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|required|string|max:255',
            'content' => 'sometimes|required|string',
            'excerpt' => 'sometimes|required|string|max:500',
            'category' => 'sometimes|required|string',
            'image_file' => 'nullable|image|max:2048',
            'read_time' => 'nullable|string',
            'is_published' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $request->only(['title', 'content', 'excerpt', 'category', 'read_time']);
        
        if ($request->has('title')) {
            $data['slug'] = Str::slug($request->title);
        }
        
        if ($request->has('is_published')) {
            $data['is_published'] = $request->boolean('is_published');
            if ($data['is_published'] && !$post->published_at) {
                $data['published_at'] = now();
            }
        }

        if ($request->hasFile('image_file')) {
            // Delete old image if it's a local file
            if ($post->image && str_contains($post->image, '/storage/')) {
                $oldPath = str_replace('/storage/', '', $post->image);
                Storage::disk('public')->delete($oldPath);
            }
            
            $path = $request->file('image_file')->store('blog_images', 'public');
            $data['image'] = '/storage/' . $path;
        } elseif ($request->has('image_url') && $request->image_url) {
             $data['image'] = $request->image_url;
        }

        $post->update($data);

        return response()->json($post);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $post = BlogPost::find($id);
        if (!$post) {
            return response()->json(['message' => 'Post not found'], 404);
        }

        if ($post->image && str_contains($post->image, '/storage/')) {
            $oldPath = str_replace('/storage/', '', $post->image);
            Storage::disk('public')->delete($oldPath);
        }

        $post->delete();

        return response()->json(['message' => 'Post deleted successfully']);
    }
}
