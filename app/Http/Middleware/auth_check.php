<?php

use Illuminate\Support\Facades\Auth;

/**
 * Reusable Authentication Guard Function & Script (auth_check.php).
 *
 * Verifies that the user has an active session and is authenticated.
 * If the session does not exist, immediately redirects the user to the login page
 * and terminates execution (exit/die). Also supports Role-Based Access Control (RBAC).
 */
if (! function_exists('auth_check')) {
    /**
     * Reusable security function that verifies session-based authentication
     * and role-based access control.
     *
     * @param  array<string>|string|null  $allowedRoles
     */
    function auth_check(array|string|null $allowedRoles = null, ?string $loginUrl = null): bool
    {
        // 1. Ensure session is initialized
        if (session_status() === PHP_SESSION_NONE && (! function_exists('app') || ! app()->bound('session'))) {
            @session_start();
        }

        $session = function_exists('request') && request()->hasSession() ? request()->session() : null;
        $userId = $session?->get('user_id') ?? ($_SESSION['user_id'] ?? null) ?? (function_exists('auth') ? Auth::id() : null);

        // 2. Direct URL bypassing check: If session user ID does not exist, redirect immediately & terminate
        if (! $userId) {
            $redirectTarget = $loginUrl ?? (function_exists('route') ? route('login') : '/login');

            if (function_exists('redirect')) {
                redirect()->guest($redirectTarget)->with('error', 'Please log in to access this page.')->send();
            } else {
                header("Location: {$redirectTarget}");
            }

            exit;
        }

        // 3. RBAC role check if allowed roles specified
        if ($allowedRoles !== null) {
            $allowedRoles = (array) $allowedRoles;
            $role = $session?->get('role') ?? ($_SESSION['role'] ?? null) ?? (function_exists('auth') ? Auth::user()?->role : null);

            if (! in_array($role, $allowedRoles, true)) {
                if (function_exists('abort')) {
                    abort(403, 'Unauthorized access.');
                } else {
                    $dashboardUrl = function_exists('route') ? route('dashboard') : '/dashboard';
                    header("Location: {$dashboardUrl}");
                    exit;
                }
            }
        }

        return true;
    }
}
