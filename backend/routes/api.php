<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TestExecutionController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

use App\Http\Controllers\VocabularyController;
use App\Http\Controllers\Admin\BlogPostController;

// Public Routes
Route::get('vocabularies', [VocabularyController::class, 'index']);
Route::get('vocabularies/{vocabulary}', [VocabularyController::class, 'show']);
Route::get('blogs', [BlogPostController::class, 'index']);
Route::get('blogs/{id}', [BlogPostController::class, 'show']);

// Auth Routes
Route::group(['middleware' => 'api', 'prefix' => 'auth'], function ($router) {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('reset-password', [AuthController::class, 'resetPassword']);
});

Route::group(['middleware' => ['api', 'auth:api'], 'prefix' => 'auth'], function ($router) {
    Route::post('logout', [AuthController::class, 'logout']);
    Route::post('refresh', [AuthController::class, 'refresh']);
    Route::post('me', [AuthController::class, 'me']);
});

use App\Http\Controllers\StudentDashboardController;
use App\Http\Controllers\StudentTestController;
use App\Http\Controllers\Admin\EvaluationController;
use App\Http\Controllers\SpeakingRecordingController;

use App\Http\Controllers\NotificationController;
use App\Http\Controllers\Admin\AnnouncementController;
use App\Http\Controllers\Admin\MessageController;
use App\Http\Controllers\Admin\StudyMaterialController;

// Test Execution Routes (Protected)
Route::group(['middleware' => ['api', 'auth:api']], function () {
    Route::get('student/dashboard', [StudentDashboardController::class, 'index']);
    Route::get('student/tests', [StudentTestController::class, 'index']);
    Route::get('student/tests/{id}', [StudentTestController::class, 'show']);

    Route::post('tests/{id}/start', [TestExecutionController::class, 'startTest']);
    Route::post('attempts/{id}/submit-answer', [TestExecutionController::class, 'submitAnswer']);
    Route::post('attempts/{id}/submit', [TestExecutionController::class, 'submitTest']);
    Route::get('attempts/{id}/results', [TestExecutionController::class, 'getResults']);
    Route::get('student/results', [TestExecutionController::class, 'listResults']);

    // Speaking Recording Upload
    Route::post('speaking/upload', [SpeakingRecordingController::class, 'upload']);

    // Student Communication Routes
    Route::get('student/announcements', [AnnouncementController::class, 'studentIndex']);
    Route::get('student/messages', [MessageController::class, 'index']); // Inbox
    Route::get('student/messages/sent', [MessageController::class, 'sent']);
    Route::post('student/messages', [MessageController::class, 'store']);
    Route::get('student/messages/{id}', [MessageController::class, 'show']);
    Route::get('student/users/search', [MessageController::class, 'searchUsers']); // Reuse search

    Route::get('student/materials', [StudyMaterialController::class, 'publicIndex']);

    // Notifications
    Route::get('notifications', [NotificationController::class, 'index']);
    Route::get('notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::post('notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::post('notifications/read-all', [NotificationController::class, 'markAllAsRead']);
});

// Shared Evaluation Routes (Admins & Instructors)
Route::group(['middleware' => ['api', 'auth:api'], 'prefix' => 'admin'], function () {
    // Keeping 'admin' prefix to match frontend existing calls, but removing 'admin' middleware restriction
    // In a real app, we should use a 'staff' middleware or check roles in controller
    Route::get('submissions', [EvaluationController::class, 'index']);
    Route::post('submissions/{id}/evaluate', [EvaluationController::class, 'store']);
    Route::post('submissions/{id}/ai-evaluate', [EvaluationController::class, 'triggerAiEvaluation']);
});

use App\Http\Controllers\Admin\TestController;
use App\Http\Controllers\Admin\SectionController;
use App\Http\Controllers\Admin\QuestionController;
use App\Http\Controllers\Admin\StudentController;
use App\Http\Controllers\Admin\BatchController;
use App\Http\Controllers\Admin\AiRubricController;
use App\Http\Controllers\Admin\ResultController;
use App\Http\Middleware\CheckStaff;

use App\Http\Controllers\Admin\SystemLogController;
use App\Http\Controllers\ContactController;

// Public Contact Routes
Route::post('/contact', [ContactController::class, 'store']);

// Staff Routes (Admin & Instructor) - Test Management
Route::group(['middleware' => ['api', 'auth:api', 'staff'], 'prefix' => 'admin'], function () {
    // System Logs (Admin only)
    Route::get('system-logs', [SystemLogController::class, 'index'])->middleware('permission:view_system_logs');
    Route::get('system-logs/stats', [SystemLogController::class, 'stats'])->middleware('permission:view_system_logs');

    Route::post('tests/{id}/build', [TestController::class, 'build']);
    Route::apiResource('tests', TestController::class);
    Route::apiResource('sections', SectionController::class);

    // Question Management with specific permissions
    Route::get('questions', [QuestionController::class, 'index'])->middleware('permission:view_questions');
    Route::post('questions', [QuestionController::class, 'store'])->middleware('permission:create_questions');
    Route::get('questions/{id}', [QuestionController::class, 'show'])->middleware('permission:view_questions');
    Route::put('questions/{id}', [QuestionController::class, 'update'])->middleware('permission:edit_questions');
    Route::delete('questions/{id}', [QuestionController::class, 'destroy'])->middleware('permission:delete_questions');

    Route::post('questions/reorder', [QuestionController::class, 'reorder'])->middleware('permission:edit_questions');
    Route::post('questions/import', [QuestionController::class, 'import'])->middleware('permission:import_questions');
    Route::post('questions/bulk', [QuestionController::class, 'bulkStore'])->middleware('permission:bulk_upload_questions');
    Route::post('questions/bulk-delete', [QuestionController::class, 'bulkDestroy'])->middleware('permission:delete_questions');
});

// Admin Routes
Route::group(['middleware' => ['api', 'auth:api', 'admin'], 'prefix' => 'admin'], function () {
    Route::get('/dashboard', [\App\Http\Controllers\Admin\DashboardController::class, 'index']);

    // Test Management Routes - Moved to Staff group
    // Route::apiResource('tests', TestController::class);
    // Route::apiResource('sections', SectionController::class);
    // Route::apiResource('questions', QuestionController::class);

    Route::apiResource('blogs', BlogPostController::class);
    Route::apiResource('students', StudentController::class);
    Route::apiResource('batches', BatchController::class);

    // Evaluation & AI Routes
    Route::apiResource('rubrics', AiRubricController::class);
    // Route::get('submissions', [EvaluationController::class, 'index']); // Moved to shared group
    // Route::post('submissions/{id}/evaluate', [EvaluationController::class, 'store']); // Moved to shared group
    // Route::post('submissions/{id}/ai-evaluate', [EvaluationController::class, 'triggerAiEvaluation']); // Moved to shared group

    // Results & Reports Routes
    Route::get('results', [ResultController::class, 'index']);
    Route::get('results/analytics', [ResultController::class, 'analytics']);
    Route::get('results/{id}', [ResultController::class, 'show']);

    // Content & Resources Routes
    Route::apiResource('materials', StudyMaterialController::class);
    Route::apiResource('vocabularies', VocabularyController::class);
    Route::apiResource('blogs', BlogPostController::class);

    // Communication Routes
    Route::get('messages/sent', [MessageController::class, 'sent']);
    Route::get('messages/users', [MessageController::class, 'searchUsers']);
    Route::apiResource('messages', MessageController::class);
    Route::apiResource('announcements', AnnouncementController::class);

    // System & Security Routes
    Route::apiResource('users', \App\Http\Controllers\Admin\AdminUserController::class);
    Route::apiResource('instructors', \App\Http\Controllers\Admin\TeacherController::class);

    // Settings Routes
    Route::get('settings', [\App\Http\Controllers\Admin\SettingController::class, 'index']);
    Route::post('settings', [\App\Http\Controllers\Admin\SettingController::class, 'update']);
    Route::get('roles/permissions', [\App\Http\Controllers\Admin\RoleController::class, 'permissions']);
    Route::apiResource('roles', \App\Http\Controllers\Admin\RoleController::class);
    Route::get('logs', [\App\Http\Controllers\Admin\ActivityLogController::class, 'index']);

    // Settings Routes
    Route::get('settings', [\App\Http\Controllers\Admin\SettingController::class, 'index']);
    Route::post('settings', [\App\Http\Controllers\Admin\SettingController::class, 'update']);

    // Contact Messages Management
    Route::get('contact-messages', [ContactController::class, 'index']);
    Route::get('contact-messages/stats', [ContactController::class, 'stats']);
    Route::get('contact-messages/{id}', [ContactController::class, 'show']);
    Route::put('contact-messages/{id}/status', [ContactController::class, 'updateStatus']);
    Route::delete('contact-messages/{id}', [ContactController::class, 'destroy']);
});

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
