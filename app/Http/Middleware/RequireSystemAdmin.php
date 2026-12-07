<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireSystemAdmin
{
    /**
     * Allow authenticated users with 'system_admin' role or designated granular permissions.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            abort(403, 'Unauthorized.');
        }

        // Full Super Administrator always authorized
        if ($user->isSystemAdmin()) {
            return $next($request);
        }

        $routeName = $request->route()?->getName() ?? '';

        // User Management routes
        if (str_starts_with($routeName, 'system-admin.users')) {
            if ($request->isMethod('GET') && ($user->can('view users') || $user->can('manage users'))) {
                return $next($request);
            }
            if (! $request->isMethod('GET') && $user->can('manage users')) {
                return $next($request);
            }
        }

        // User Role Assignment routes
        if ($routeName === 'system-admin.roles.user-assignments') {
            if ($user->can('view roles') || $user->can('manage user roles') || $user->can('manage roles')) {
                return $next($request);
            }
        }
        if ($routeName === 'system-admin.roles.users.assign') {
            if ($user->can('manage user roles')) {
                return $next($request);
            }
        }

        // Role Definition routes
        if (str_starts_with($routeName, 'system-admin.roles')) {
            if ($request->isMethod('GET') && ($user->can('view roles') || $user->can('manage roles'))) {
                return $next($request);
            }
            if (! $request->isMethod('GET') && $user->can('manage roles')) {
                return $next($request);
            }
        }

        // Permission Management routes
        if (str_starts_with($routeName, 'system-admin.permissions')) {
            if ($user->can('manage permissions')) {
                return $next($request);
            }
        }

        // System Settings routes
        if (str_starts_with($routeName, 'system-admin.settings')) {
            if ($user->can('manage settings')) {
                return $next($request);
            }
        }

        abort(403, 'System Administrator or authorized permission required.');
    }
}
