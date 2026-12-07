<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class PersonaSwitchController extends Controller
{
    /**
     * Fast-switch the active demo persona between System Administrator,
     * Student Affairs Administrator, and Student Leader.
     */
    public function switch(Request $request): RedirectResponse
    {
        $targetRole = $request->input('role', 'admin');

        $emailMap = [
            'system_admin' => 'sysadmin@university.edu',
            'admin' => 'admin@university.edu',
            'student' => 'student@university.edu',
        ];

        $email = $emailMap[$targetRole] ?? 'student@university.edu';
        $user = User::where('email', $email)->first();

        if (! $user) {
            // Fallback: update current user's role
            $currentUser = $request->user();
            if ($currentUser) {
                $currentUser->update(['role' => $targetRole]);
                $user = $currentUser;
            }
        }

        if ($user) {
            Auth::login($user);
            $request->session()->regenerate();
            $request->session()->put([
                'user_id' => $user->id,
                'role' => $user->role,
                'is_authenticated' => true,
                'auth_status' => 'authenticated',
            ]);
        }

        $roleLabels = [
            'system_admin' => 'Super Admin',
            'admin' => 'Admin User',
            'student' => 'Student President User',
        ];

        $routeMap = [
            'system_admin' => 'system-admin.dashboard',
            'admin' => 'admin.dashboard',
            'student' => 'student.dashboard',
        ];

        $roleTitle = $roleLabels[$targetRole] ?? 'Student President User';
        $route = $routeMap[$targetRole] ?? 'student.dashboard';

        return redirect()->route($route)->with('success', "Persona switched to: {$roleTitle}");
    }
}
