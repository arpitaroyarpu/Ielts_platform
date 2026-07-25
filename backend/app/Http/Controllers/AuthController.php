<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\InstructorProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Tymon\JWTAuth\Facades\JWTAuth;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $baseRules = [
            'email' => 'required|email|unique:users',
            'password' => 'required|min:8|confirmed',
            'full_name' => 'required|string|max:255',
            'role' => 'required|in:student,instructor',
        ];
        
        if ($request->role === 'instructor') {
            $teacherRules = [
                'phone_number' => 'required|string|max:30',
                'date_of_birth' => 'required|date',
                'gender' => 'required|in:male,female,other',
                'nationality' => 'required|string|max:100',
                'current_address' => 'required|string|max:1000',
                'highest_degree' => 'required|string|max:100',
                'major_subject' => 'required|string|max:100',
                'institution_name' => 'required|string|max:150',
                'graduation_year' => 'required|integer|min:1950|max:' . date('Y'),
                'skills' => 'required|array|min:1',
                'skills.*' => 'in:Listening,Reading,Writing,Speaking',
                'specialization' => 'required|array|min:1',
                'specialization.*' => 'string|max:100',
                'ielts_score' => 'required|string|max:20',
                'profile_photo_url' => 'nullable|url',
                'ielts_certificate' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120', // 5MB max
            ];
            $rules = array_merge($baseRules, $teacherRules);
        } else {
            $rules = $baseRules;
        }

        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $isActive = $request->role === 'student'; // Students active by default, instructors need approval

        $userData = [
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'full_name' => $request->full_name,
            'role' => $request->role,
            'is_active' => $isActive,
        ];
        if ($request->role === 'instructor' && $request->filled('profile_photo_url')) {
            $userData['profile_picture_url'] = $request->profile_photo_url;
        }
        $user = User::create($userData);

        // If user is inactive (instructor), do not generate token immediately or handle differently
        // For now, we can still return token but login will fail, or just don't return token.
        // Better: Don't return token if inactive.
        
        if (!$isActive) {
            $ieltsCertificateUrl = null;
            if ($request->hasFile('ielts_certificate')) {
                $useCloudinary = env('CLOUDINARY_API_KEY') && env('CLOUDINARY_API_SECRET') && env('CLOUDINARY_CLOUD_NAME');
                if ($useCloudinary) {
                    $upload = Cloudinary::uploadApi()->upload(
                        $request->file('ielts_certificate')->getRealPath(),
                        [
                            'folder' => 'ielts_certificates',
                            'access_mode' => 'public',
                            'resource_type' => 'auto'
                        ]
                    );
                    $ieltsCertificateUrl = $upload['secure_url'];
                } else {
                    $path = $request->file('ielts_certificate')->store('ielts_certificates', 'public');
                    $ieltsCertificateUrl = asset('storage/' . $path);
                }
            }

            InstructorProfile::create([
                'user_id' => $user->id,
                'phone_number' => $request->phone_number,
                'date_of_birth' => $request->date_of_birth,
                'gender' => $request->gender,
                'nationality' => $request->nationality,
                'current_address' => $request->current_address,
                'highest_degree' => $request->highest_degree,
                'major_subject' => $request->major_subject,
                'institution_name' => $request->institution_name,
                'graduation_year' => $request->graduation_year,
                'skills' => $request->skills,
                'specialization' => $request->specialization,
                'ielts_score' => $request->ielts_score,
                'ielts_certificate_url' => $ieltsCertificateUrl,
            ]);
            
            return response()->json([
                'message' => 'Registration successful. Your account is pending approval by an administrator.',
                'user' => $user,
                'require_approval' => true
            ], 201);
        }

        $token = JWTAuth::fromUser($user);

        return response()->json([
            'message' => 'User registered successfully',
            'user' => $user,
            'token' => $token,
        ], 201);
    }

    public function login(Request $request)
    {
        $credentials = $request->only('email', 'password');

        // Check if user exists and is active before attempting JWT
        $user = User::where('email', $request->email)->first();
        if ($user && !$user->is_active) {
            return response()->json(['error' => 'Your account is pending approval or inactive.'], 403);
        }

        if (!$token = JWTAuth::attempt($credentials)) {
            return response()->json(['error' => 'Invalid credentials'], 401);
        }

        // Pass the user explicitly to ensure it's available in the response
        return $this->respondWithToken($token, $user);
    }

    public function me()
    {
        $user = Auth::guard('api')->user();
        if ($user) {
            /** @var \App\Models\User $user */
            $user->load(['roles.permissions']);
            $user->all_permissions = $user->roles->flatMap->permissions->pluck('slug')->unique()->values();
        }
        return response()->json($user);
    }

    public function logout()
    {
        Auth::guard('api')->logout();

        return response()->json(['message' => 'Successfully logged out']);
    }

    public function refresh()
    {
        return $this->respondWithToken(JWTAuth::refresh());
    }

    public function forgotPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $email = $request->email;
        $user = User::where('email', $email)->first();

        // Generate a random 6-digit token for simplicity
        $token = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        // Store in password_reset_tokens table
        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $email],
            ['token' => Hash::make($token), 'created_at' => now()]
        );

        // Log the reset token (since mail driver is 'log')
        \Illuminate\Support\Facades\Log::info("Password reset token for {$email}: {$token}");

        // In dev mode, return the token in the response
        // In production, you'd send an email instead
        return response()->json([
            'message' => 'Password reset link has been sent to your email.',
            'token' => $token, // Dev-only: so frontend can auto-fill
            'email' => $email,
        ]);
    }

    public function resetPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
            'token' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $email = $request->email;
        $token = $request->token;
        $password = $request->password;

        // Find the reset token record
        $record = DB::table('password_reset_tokens')->where('email', $email)->first();

        if (!$record) {
            return response()->json(['error' => 'No password reset request found for this email.'], 404);
        }

        // Check if token is expired (60 minutes)
        $createdAt = \Carbon\Carbon::parse($record->created_at);
        if ($createdAt->diffInMinutes(now()) > 60) {
            DB::table('password_reset_tokens')->where('email', $email)->delete();
            return response()->json(['error' => 'Reset token has expired. Please request a new one.'], 400);
        }

        // Verify the token
        if (!Hash::check($token, $record->token)) {
            return response()->json(['error' => 'Invalid reset token.'], 400);
        }

        // Update the user's password
        $user = User::where('email', $email)->first();
        $user->update(['password' => Hash::make($password)]);

        // Delete the used token
        DB::table('password_reset_tokens')->where('email', $email)->delete();

        return response()->json([
            'message' => 'Password has been reset successfully. You can now login with your new password.',
        ]);
    }

    protected function respondWithToken($token, $user = null)
    {
        // If user is not passed, try to get it from auth guard
        if (!$user) {
            $user = Auth::guard('api')->user();
        }

        return response()->json([
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => config('jwt.ttl') * 60,
            'user' => $user
        ]);
    }
}
