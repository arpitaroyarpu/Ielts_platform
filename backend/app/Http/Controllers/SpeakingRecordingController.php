<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;

class SpeakingRecordingController extends Controller
{
    /**
     * Upload a speaking recording to Cloudinary.
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function upload(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'audio' => 'required|file|mimes:mp3,wav,m4a,webm,ogg|max:10240', // Max 10MB
            'question_id' => 'nullable|string',
            'test_result_id' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $file = $request->file('audio');
            
            // Upload to Cloudinary
            // We use 'auto' resource type to handle various audio formats
            $result = Cloudinary::uploadApi()->upload($file->getRealPath(), [
                'folder' => 'ielts/speaking_recordings',
                'resource_type' => 'auto',
            ]);

            $url = $result['secure_url'] ?? $result['url'];
            $publicId = $result['public_id'];

            return response()->json([
                'status' => 'success',
                'url' => $url,
                'public_id' => $publicId,
                'message' => 'Audio uploaded successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Speaking recording upload failed: ' . $e->getMessage(), [
                'exception' => $e,
                'user_id' => Auth::id()
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to upload audio: ' . $e->getMessage()
            ], 500);
        }
    }
}
