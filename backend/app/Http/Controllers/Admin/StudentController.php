<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\StudentProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class StudentController extends Controller
{
    public function index(Request $request)
    {
        $query = User::where('role', 'student')->with('studentProfile.batch');

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }
        
        if ($request->has('batch_id')) {
            $query->whereHas('studentProfile', function($q) use ($request) {
                $q->where('batch_id', $request->batch_id);
            });
        }

        $students = $query->latest()->get();
        return response()->json($students);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'full_name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'phone_number' => 'nullable|string',
            'batch_id' => 'nullable|exists:batches,id',
            'target_band_score' => 'nullable|numeric|min:0|max:9',
            'enrollment_type' => 'required|in:basic,standard,premium,intensive',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        try {
            DB::beginTransaction();

            $user = User::create([
                'full_name' => $request->full_name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => 'student',
                'is_active' => true,
            ]);

            $studentProfile = StudentProfile::create([
                'user_id' => $user->id,
                'batch_id' => $request->batch_id,
                'phone_number' => $request->phone_number,
                'target_band_score' => $request->target_band_score,
                'enrollment_type' => $request->enrollment_type,
                'notes' => $request->notes,
            ]);

            DB::commit();

            return response()->json([
                'message' => 'Student created successfully',
                'student' => $user->load('studentProfile.batch')
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to create student: ' . $e->getMessage()], 500);
        }
    }

    public function show($id)
    {
        $student = User::where('role', 'student')
                       ->with('studentProfile.batch')
                       ->find($id);

        if (!$student) {
            return response()->json(['message' => 'Student not found'], 404);
        }

        return response()->json($student);
    }

    public function update(Request $request, $id)
    {
        $user = User::where('role', 'student')->find($id);

        if (!$user) {
            return response()->json(['message' => 'Student not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'full_name' => 'string|max:255',
            'email' => 'email|unique:users,email,' . $id,
            'phone_number' => 'nullable|string',
            'batch_id' => 'nullable|exists:batches,id',
            'target_band_score' => 'nullable|numeric|min:0|max:9',
            'enrollment_type' => 'in:basic,standard,premium,intensive',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        try {
            DB::beginTransaction();

            $user->update($request->only(['full_name', 'email', 'is_active']));

            if ($request->has('password') && $request->password) {
                $user->update(['password' => Hash::make($request->password)]);
            }

            $profileData = $request->only([
                'batch_id', 
                'phone_number', 
                'target_band_score', 
                'enrollment_type', 
                'notes'
            ]);

            if ($user->studentProfile) {
                $user->studentProfile->update($profileData);
            } else {
                // Create profile if it doesn't exist
                $profileData['user_id'] = $user->id;
                StudentProfile::create($profileData);
            }

            DB::commit();

            return response()->json([
                'message' => 'Student updated successfully',
                'student' => $user->load('studentProfile.batch')
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to update student'], 500);
        }
    }

    public function destroy($id)
    {
        $user = User::where('role', 'student')->find($id);

        if (!$user) {
            return response()->json(['message' => 'Student not found'], 404);
        }

        $user->delete();

        return response()->json(['message' => 'Student deleted successfully']);
    }
}
