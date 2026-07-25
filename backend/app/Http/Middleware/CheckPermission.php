<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class CheckPermission
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        if (!Auth::guard('api')->check()) {
            return response()->json(['message' => 'Unauthorized.'], 401);
        }

        /** @var \App\Models\User $user */
        $user = Auth::guard('api')->user();

        if (!$user->hasPermission($permission)) {
            \Illuminate\Support\Facades\Log::warning('Permission denied', [
                'user_id' => $user->id,
                'email' => $user->email,
                'role_attribute' => $user->role,
                'permission_required' => $permission,
                'roles' => $user->roles->pluck('slug')->toArray(),
                'all_permissions' => $user->roles->flatMap->permissions->pluck('slug')->unique()->values()->toArray()
            ]);
            return response()->json([
                'message' => "Forbidden. Permission '$permission' required.",
                'debug_role' => $user->role
            ], 403);
        }

        return $next($request);
    }
}
