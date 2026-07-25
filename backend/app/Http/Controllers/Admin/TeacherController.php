<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;

class TeacherController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = User::where('role', 'instructor')->with('instructorProfile');

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($request->has('status')) {
            if ($request->status === 'pending') {
                $query->where('is_active', false);
            } elseif ($request->status === 'active') {
                $query->where('is_active', true);
            }
        }

        $teachers = $query->latest()->paginate(15);

        // Sign Cloudinary URLs for secure access
        $teachers->getCollection()->transform(function ($teacher) {
            if ($teacher->instructorProfile && $teacher->instructorProfile->ielts_certificate_url) {
                $url = $teacher->instructorProfile->ielts_certificate_url;
                if (str_contains($url, 'cloudinary.com')) {
                    // Extract path after upload/ and version
                    if (preg_match('/\/upload\/(?:v\d+\/)?(.+)$/', $url, $matches)) {
                        try {
                            $publicIdWithExt = $matches[1];
                            // Check if it's a PDF
                            if (str_ends_with(strtolower($publicIdWithExt), '.pdf')) {
                                // For PDFs, deliver as JPG to avoid 401 errors on PDF delivery
                                $publicId = substr($publicIdWithExt, 0, -4);
                                $signedUrl = Cloudinary::image($publicId)->extension('jpg')->signUrl()->toUrl();
                                
                                // Generate a private download URL for the full PDF
                                $downloadUrl = Cloudinary::uploadApi()->privateDownloadUrl($publicId, 'pdf', [
                                    'resource_type' => 'image',
                                    'type' => 'upload'
                                ]);
                                $teacher->instructorProfile->ielts_certificate_download_url = $downloadUrl;
                            } else {
                                // For other images, just sign them
                                $signedUrl = Cloudinary::image($publicIdWithExt)->signUrl()->toUrl();
                                $teacher->instructorProfile->ielts_certificate_download_url = $signedUrl;
                            }
                            $teacher->instructorProfile->ielts_certificate_url = $signedUrl;
                        } catch (\Exception $e) {
                            // Keep original URL if signing fails
                        }
                    }
                }
            }
            return $teacher;
        });

        return response()->json($teachers);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $teacher = User::where('role', 'instructor')->find($id);

        if (!$teacher) {
            return response()->json(['message' => 'Teacher not found'], 404);
        }

        $request->validate([
            'is_active' => 'required|boolean'
        ]);

        $teacher->is_active = $request->is_active;
        $teacher->save();

        return response()->json([
            'message' => 'Teacher status updated successfully',
            'teacher' => $teacher
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $teacher = User::where('role', 'instructor')->find($id);

        if (!$teacher) {
            return response()->json(['message' => 'Teacher not found'], 404);
        }

        $teacher->delete();

        return response()->json(['message' => 'Teacher deleted successfully']);
    }
}
