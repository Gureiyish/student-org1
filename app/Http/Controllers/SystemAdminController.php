<?php

namespace App\Http\Controllers;

use App\Models\ApplicationReview;
use App\Models\OrganizationApplication;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SystemAdminController extends Controller
{
    /**
     * Display the system administration dashboard.
     */
    public function dashboard(): Response
    {
        $userStats = [
            'total' => User::count(),
            'students' => User::where('role', 'student')->count(),
            'admins' => User::where('role', 'admin')->count(),
            'systemAdmins' => User::where('role', 'system_admin')->count(),
        ];

        $applicationStats = [
            'total' => OrganizationApplication::count(),
            'draft' => OrganizationApplication::where('status', 'draft')->count(),
            'submitted' => OrganizationApplication::where('status', 'submitted')->count(),
            'underReview' => OrganizationApplication::where('status', 'under_review')->count(),
            'approved' => OrganizationApplication::where('status', 'approved')->count(),
            'revisionRequired' => OrganizationApplication::where('status', 'revision_required')->count(),
            'rejected' => OrganizationApplication::where('status', 'rejected')->count(),
        ];

        $recentUsers = User::orderByDesc('created_at')->take(10)->get();

        $settings = [
            'accreditation_window_open' => (bool) SystemSetting::get('accreditation_window_open', true),
            'academic_year' => (string) SystemSetting::get('academic_year', '2026-2027'),
            'allow_late_renewals' => (bool) SystemSetting::get('allow_late_renewals', false),
            'maintenance_mode' => (bool) SystemSetting::get('maintenance_mode', false),
        ];

        // Retrieve last 50 lines of logs if log file exists
        $systemLogs = [];
        $logPath = storage_path('logs/laravel.log');
        if (File::exists($logPath)) {
            $rawLines = array_slice(file($logPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [], -50);
            $systemLogs = array_reverse($rawLines);
        }

        // Applications that can be overridden / un-stuck
        $stuckApplications = OrganizationApplication::with('user')
            ->whereIn('status', ['submitted', 'under_review', 'revision_required'])
            ->latest('updated_at')
            ->take(10)
            ->get();

        return Inertia::render('system-admin/dashboard', [
            'userStats' => $userStats,
            'applicationStats' => $applicationStats,
            'recentUsers' => $recentUsers,
            'settings' => $settings,
            'systemLogs' => $systemLogs,
            'stuckApplications' => $stuckApplications,
        ]);
    }

    /**
     * Display the user management listing.
     */
    public function users(Request $request): Response
    {
        $query = User::with(['roles.permissions', 'permissions']);

        if ($request->filled('role') && $request->input('role') !== 'all') {
            $query->where('role', $request->input('role'));
        }

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query->orderBy('name')->paginate(20)->withQueryString();

        $users->getCollection()->transform(function (User $u) {
            $u->is_pending = $u->isPending();
            $u->active_permissions = $u->getAllPermissions()->pluck('name')->toArray();

            return $u;
        });

        $allRoles = Role::with('permissions')->orderBy('name')->where('name', '!=', 'Super Admin')->get();
        $allPermissions = Permission::orderBy('name')->get(['id', 'name']);

        return Inertia::render('system-admin/users', [
            'users' => $users,
            'allRoles' => $allRoles,
            'allPermissions' => $allPermissions,
            'filters' => $request->only(['role', 'search']),
        ]);
    }

    /**
     * Create a new user account across any role.
     */
    public function storeUser(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', Password::defaults()],
            'role' => ['required', Rule::in(['student', 'admin', 'system_admin'])],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
        ]);

        $user->forceFill(['email_verified_at' => now()])->save();

        $roleName = match ($user->role) {
            'system_admin' => 'Super Admin',
            'admin' => 'Student Affairs Admin',
            default => 'Organization President',
        };

        if (Role::where('name', $roleName)->exists()) {
            $user->assignRole($roleName);
        }

        return back()->with('success', "User \"{$user->name}\" created successfully with role \"{$user->role}\".");
    }

    /**
     * Update a user's role or basic details.
     */
    public function updateUser(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'role' => ['sometimes', Rule::in(['student', 'admin', 'system_admin'])],
        ]);

        $user->update($validated);

        return back()->with('success', "User \"{$user->name}\" updated successfully.");
    }

    /**
     * Activate or deactivate a user account by toggling email_verified_at.
     */
    public function toggleUserActive(User $user): RedirectResponse
    {
        // Prevent a system admin from deactivating themselves
        if (request()->user()->is($user)) {
            return back()->with('error', 'You cannot deactivate your own account.');
        }

        if ($user->email_verified_at !== null) {
            $user->forceFill(['email_verified_at' => null])->save();
            $message = "User \"{$user->name}\" has been deactivated.";
        } else {
            $user->forceFill(['email_verified_at' => now()])->save();
            $message = "User \"{$user->name}\" has been activated.";
        }

        return back()->with('success', $message);
    }

    /**
     * Permanently delete a user account and all associated data.
     */
    public function destroyUser(User $user): RedirectResponse
    {
        // Prevent system admins from deleting themselves
        if (request()->user()->is($user)) {
            return back()->with('error', 'You cannot delete your own account.');
        }

        $name = $user->name;

        DB::transaction(function () use ($user) {
            OrganizationApplication::where('reviewer_id', $user->id)->update(['reviewer_id' => null]);
            $user->delete();
        });

        return back()->with('success', "User \"{$name}\" has been permanently deleted.");
    }

    /**
     * Update global system parameters.
     */
    public function updateSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'accreditation_window_open' => ['required', 'boolean'],
            'academic_year' => ['required', 'string', 'max:50'],
            'allow_late_renewals' => ['sometimes', 'boolean'],
            'maintenance_mode' => ['sometimes', 'boolean'],
        ]);

        SystemSetting::set('accreditation_window_open', $validated['accreditation_window_open'], 'boolean', 'Controls whether new proposals/renewals can be submitted.');
        SystemSetting::set('academic_year', $validated['academic_year'], 'string', 'Current academic year.');

        if (array_key_exists('allow_late_renewals', $validated)) {
            SystemSetting::set('allow_late_renewals', $validated['allow_late_renewals'], 'boolean', 'Permits renewal proposals after deadline.');
        }

        if (array_key_exists('maintenance_mode', $validated)) {
            SystemSetting::set('maintenance_mode', $validated['maintenance_mode'], 'boolean', 'Puts application forms into read-only maintenance.');
        }

        return back()->with('success', 'System configuration parameters updated successfully.');
    }

    /**
     * System Admin override for stuck application states.
     * Bypasses normal approval workflows.
     */
    public function overrideApplicationStatus(Request $request, OrganizationApplication $application): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['draft', 'submitted', 'under_review', 'revision_required', 'approved', 'rejected'])],
            'reason' => ['required', 'string', 'max:1000'],
        ]);

        $admin = $request->user();
        $fromStatus = $application->status;
        $toStatus = $validated['status'];

        DB::transaction(function () use ($application, $admin, $fromStatus, $toStatus, $validated) {
            $application->update([
                'status' => $toStatus,
                'reviewed_at' => in_array($toStatus, ['approved', 'rejected', 'revision_required']) ? now() : $application->reviewed_at,
                'reviewer_id' => $admin->id,
            ]);

            ApplicationReview::create([
                'organization_application_id' => $application->id,
                'admin_id' => $admin->id,
                'action' => 'system_admin_override',
                'from_status' => $fromStatus,
                'to_status' => $toStatus,
                'reasons' => "[SYSTEM ADMIN OVERRIDE by {$admin->name}] {$validated['reason']}",
                'checklist_results' => $application->evaluateCompliance(),
            ]);
        });

        return back()->with('success', "Application \"{$application->name}\" status forcefully transitioned from '{$fromStatus}' to '{$toStatus}'.");
    }

    /**
     * Export complete database backup snapshot as JSON download.
     */
    public function downloadBackup(): StreamedResponse
    {
        $data = [
            'exported_at' => now()->toIso8601String(),
            'version' => '1.0.0',
            'users' => User::all()->makeVisible(['email_verified_at', 'role']),
            'settings' => SystemSetting::all(),
            'applications' => OrganizationApplication::with(['members', 'events', 'reviews'])->get(),
        ];

        $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
        $filename = 'backup-student-org-'.now()->format('Y-m-d-His').'.json';

        return response()->streamDownload(function () use ($json) {
            echo $json;
        }, $filename, [
            'Content-Type' => 'application/json',
        ]);
    }
}
