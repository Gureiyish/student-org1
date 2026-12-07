<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureSessionAuthenticated
{
    /**
     * Handle an incoming request.
     *
     * Validates session-based authentication against direct URL bypassing,
     * ensuring that an active session with a valid user ID exists.
     * Also enforces Role-Based Access Control (RBAC) across protected route prefixes.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        // 1. Synchronize session variables if authenticated via guard
        if ($request->user() && $request->hasSession()) {
            if (! $request->session()->has('user_id')) {
                $request->session()->put([
                    'user_id' => $request->user()->id,
                    'role' => $request->user()->role,
                    'is_authenticated' => true,
                    'auth_status' => 'authenticated',
                ]);
            }
        }

        // 2. Direct URL bypassing check: Ensure session variable containing user_id exists
        $sessionUserId = $request->hasSession() ? $request->session()->get('user_id') : null;

        if (! $sessionUserId && ! $request->user()) {
            return redirect()->guest(route('login'))->with('error', 'Please log in to access this page.');
        }

        // Resolve active session role
        $role = $request->hasSession()
            ? ($request->session()->get('role') ?? $request->user()?->role)
            : $request->user()?->role;

        // 3. RBAC Check on Route Prefixes
        // A. /system-admin/* requires system_admin role
        if ($request->is('system-admin') || $request->is('system-admin/*')) {
            if ($role !== 'system_admin') {
                abort(403, 'Unauthorized access: System Administrator privileges required.');
            }
        }

        // B. /admin/* requires admin or system_admin role (Student Affairs Reviewers or Sysadmins)
        if ($request->is('admin') || $request->is('admin/*')) {
            if (! in_array($role, ['admin', 'system_admin'], true)) {
                return redirect()->route('dashboard')->with('error', 'Unauthorized access: Administrator privileges required.');
            }
        }

        // 4. Explicit Middleware Role Arguments Check (if provided)
        if (! empty($roles)) {
            if (! in_array($role, $roles, true)) {
                if ($role === 'student' && in_array('system_admin', $roles, true)) {
                    abort(403, 'Unauthorized access.');
                }

                return redirect()->route('dashboard')->with('error', 'Unauthorized access for your account role.');
            }
        }

        return $next($request);
    }
}
