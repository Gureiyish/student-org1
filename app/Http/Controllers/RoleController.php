<?php

namespace App\Http\Controllers;

use App\Models\RoleAuditLog;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    // ──────────────────────────────────────────────────────────────
    // Roles CRUD
    // ──────────────────────────────────────────────────────────────

    /**
     * List all roles with their permissions and user counts.
     */
    public function index(Request $request): Response
    {
        $query = Role::withCount('users');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where('name', 'like', "%{$search}%");
        }

        $roles = $query->orderBy('name')->paginate(20)->withQueryString();

        // Load permissions for each role
        $roles->getCollection()->transform(function (Role $role) {
            $role->load('permissions');

            return $role;
        });

        $allPermissions = Permission::orderBy('name')->get(['id', 'name']);

        $auditLogs = RoleAuditLog::with('performer')
            ->latest()
            ->take(30)
            ->get();

        return Inertia::render('system-admin/roles/index', [
            'roles' => $roles,
            'allPermissions' => $allPermissions,
            'auditLogs' => $auditLogs,
            'filters' => $request->only(['search']),
        ]);
    }

    /**
     * Show create role form.
     */
    public function create(): Response
    {
        return Inertia::render('system-admin/roles/create', [
            'allPermissions' => Permission::orderBy('name')->get(['id', 'name']),
        ]);
    }

    /**
     * Persist a new role.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('roles', 'name')],
            'description' => ['nullable', 'string', 'max:500'],
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ]);

        DB::transaction(function () use ($validated, $request) {
            $role = Role::create([
                'name' => $validated['name'],
                'guard_name' => 'web',
            ]);

            if (! empty($validated['permissions'])) {
                $role->syncPermissions($validated['permissions']);
            }

            // Store description as a separate "meta" permission-less approach via payload
            RoleAuditLog::create([
                'performed_by' => $request->user()->id,
                'action' => 'role_created',
                'subject_type' => 'role',
                'subject_id' => $role->id,
                'subject_label' => $role->name,
                'payload' => [
                    'name' => $role->name,
                    'description' => $validated['description'] ?? null,
                    'permissions' => $validated['permissions'] ?? [],
                ],
            ]);
        });

        return redirect()->route('system-admin.roles.index')
            ->with('success', "Role \"{$validated['name']}\" created successfully.");
    }

    /**
     * Show the edit form for a role.
     */
    public function edit(Role $role): Response
    {
        $role->load('permissions');

        return Inertia::render('system-admin/roles/edit', [
            'role' => $role,
            'allPermissions' => Permission::orderBy('name')->get(['id', 'name']),
        ]);
    }

    /**
     * Update an existing role's name and permissions.
     */
    public function update(Request $request, Role $role): RedirectResponse
    {
        $this->preventSuperAdminModification($role);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('roles', 'name')->ignore($role->id)],
            'description' => ['nullable', 'string', 'max:500'],
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ]);

        $before = [
            'name' => $role->name,
            'permissions' => $role->permissions->pluck('name')->toArray(),
        ];

        DB::transaction(function () use ($role, $validated, $request, $before) {
            $role->update(['name' => $validated['name']]);
            $role->syncPermissions($validated['permissions'] ?? []);

            RoleAuditLog::create([
                'performed_by' => $request->user()->id,
                'action' => 'role_updated',
                'subject_type' => 'role',
                'subject_id' => $role->id,
                'subject_label' => $role->name,
                'payload' => [
                    'before' => $before,
                    'after' => [
                        'name' => $validated['name'],
                        'description' => $validated['description'] ?? null,
                        'permissions' => $validated['permissions'] ?? [],
                    ],
                ],
            ]);
        });

        return redirect()->route('system-admin.roles.index')
            ->with('success', "Role \"{$role->name}\" updated successfully.");
    }

    /**
     * Delete a role (only if no users are currently assigned to it).
     */
    public function destroy(Request $request, Role $role): RedirectResponse
    {
        $this->preventSuperAdminModification($role);

        $userCount = $role->users()->count();

        if ($userCount > 0) {
            return back()->with('error', "Cannot delete \"{$role->name}\": {$userCount} user(s) still have this role. Reassign them first.");
        }

        $roleName = $role->name;

        DB::transaction(function () use ($role, $roleName, $request) {
            RoleAuditLog::create([
                'performed_by' => $request->user()->id,
                'action' => 'role_deleted',
                'subject_type' => 'role',
                'subject_id' => $role->id,
                'subject_label' => $roleName,
                'payload' => [
                    'name' => $roleName,
                    'permissions' => $role->permissions->pluck('name')->toArray(),
                ],
            ]);

            $role->delete();
        });

        return redirect()->route('system-admin.roles.index')
            ->with('success', "Role \"{$roleName}\" deleted successfully.");
    }

    // ──────────────────────────────────────────────────────────────
    // User-Role Assignment
    // ──────────────────────────────────────────────────────────────

    /**
     * List all users with their current Spatie roles and permissions.
     */
    public function userRoles(Request $request): Response
    {
        $query = User::with(['roles.permissions', 'permissions']);

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($request->filled('role') && $request->input('role') !== 'all') {
            $roleFilter = $request->input('role');
            $query->where(function ($q) use ($roleFilter) {
                $q->whereHas('roles', fn ($r) => $r->where('name', $roleFilter))
                    ->orWhere('role', $roleFilter);
            });
        }

        $users = $query->orderBy('name')->paginate(20)->withQueryString();

        $users->getCollection()->transform(function (User $u) {
            $u->active_permissions = $u->getAllPermissions()->pluck('name')->toArray();

            return $u;
        });

        $allRoles = Role::with('permissions')->orderBy('name')->where('name', '!=', 'Super Admin')->get();
        $allPermissions = Permission::orderBy('name')->get(['id', 'name']);

        return Inertia::render('system-admin/roles/user-assignments', [
            'users' => $users,
            'allRoles' => $allRoles,
            'allPermissions' => $allPermissions,
            'filters' => $request->only(['search', 'role']),
        ]);
    }

    /**
     * Assign / sync granular roles and direct permissions for a specific user.
     */
    public function assignRoles(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'roles' => ['nullable', 'array'],
            'roles.*' => ['string', 'exists:roles,name'],
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
            'system_role' => ['sometimes', 'nullable', Rule::in(['student', 'admin', 'system_admin'])],
            'role' => ['sometimes', 'nullable', Rule::in(['student', 'admin', 'system_admin'])],
        ]);

        $currentUser = $request->user();
        $targetSystemRole = $validated['system_role'] ?? $validated['role'] ?? null;

        // Protect Super Admin from demoting their own account from system_admin
        if ($user->isSystemAdmin() && $currentUser->is($user) && $targetSystemRole !== null && $targetSystemRole !== 'system_admin') {
            return back()->with('error', 'You cannot demote your own account from System Administrator.');
        }

        // Protect Super Admin from having their custom elevated role stripped by mistake
        if ($user->isSystemAdmin() && $currentUser->is($user) && array_key_exists('roles', $validated) && empty($validated['roles'])) {
            return back()->with('error', 'You cannot remove all roles from your own Super Admin account.');
        }

        $beforeSystemRole = $user->role;
        $beforeRoles = $user->roles->pluck('name')->toArray();
        $beforePermissions = $user->getAllPermissions()->pluck('name')->toArray();

        $afterRoles = array_key_exists('roles', $validated) ? ($validated['roles'] ?? []) : $beforeRoles;

        DB::transaction(function () use ($user, $validated, $targetSystemRole, $afterRoles, $beforeRoles, $beforePermissions, $beforeSystemRole, $request) {
            if (array_key_exists('roles', $validated)) {
                $user->syncRoles($afterRoles);
            }

            if (array_key_exists('permissions', $validated)) {
                $user->syncPermissions($validated['permissions'] ?? []);
                $user->has_custom_permissions = true;
                $user->save();
            }

            // Sync user->role column if explicitly passed or infer based on capabilities
            if ($targetSystemRole !== null) {
                $user->update(['role' => $targetSystemRole]);
            } elseif (in_array('Super Admin', $afterRoles, true)) {
                $user->update(['role' => 'system_admin']);
            } elseif (in_array('Admin', $afterRoles, true) || in_array('Student Affairs Admin', $afterRoles, true) || $user->can('review applications')) {
                $user->update(['role' => 'admin']);
            } else {
                $user->update(['role' => 'student']);
            }

            RoleAuditLog::create([
                'performed_by' => $request->user()->id,
                'action' => 'role_assigned',
                'subject_type' => 'user',
                'subject_id' => $user->id,
                'subject_label' => $user->name,
                'payload' => [
                    'before' => [
                        'roles' => $beforeRoles,
                        'permissions' => $beforePermissions,
                        'system_role' => $beforeSystemRole,
                    ],
                    'after' => [
                        'roles' => $user->roles->pluck('name')->toArray(),
                        'permissions' => $user->getAllPermissions()->pluck('name')->toArray(),
                        'system_role' => $user->role,
                    ],
                ],
            ]);
        });

        return back()->with('success', "Roles and permissions updated for \"{$user->name}\".");
    }

    // ──────────────────────────────────────────────────────────────
    // Permissions
    // ──────────────────────────────────────────────────────────────

    /**
     * List and create/delete individual permissions.
     */
    public function permissions(Request $request): Response
    {
        $permissions = Permission::orderBy('name')->paginate(30)->withQueryString();

        return Inertia::render('system-admin/roles/permissions', [
            'permissions' => $permissions,
            'filters' => $request->only(['search']),
        ]);
    }

    /**
     * Create a new permission.
     */
    public function storePermission(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('permissions', 'name')],
        ]);

        $permission = Permission::create(['name' => $validated['name'], 'guard_name' => 'web']);

        RoleAuditLog::create([
            'performed_by' => $request->user()->id,
            'action' => 'permission_created',
            'subject_type' => 'permission',
            'subject_id' => $permission->id,
            'subject_label' => $permission->name,
            'payload' => ['name' => $permission->name],
        ]);

        return back()->with('success', "Permission \"{$permission->name}\" created.");
    }

    /**
     * Delete a permission.
     */
    public function destroyPermission(Request $request, Permission $permission): RedirectResponse
    {
        $name = $permission->name;

        RoleAuditLog::create([
            'performed_by' => $request->user()->id,
            'action' => 'permission_deleted',
            'subject_type' => 'permission',
            'subject_id' => $permission->id,
            'subject_label' => $name,
            'payload' => ['name' => $name],
        ]);

        $permission->delete();

        return back()->with('success', "Permission \"{$name}\" deleted.");
    }

    // ──────────────────────────────────────────────────────────────
    // Helpers
    // ──────────────────────────────────────────────────────────────

    /**
     * Block mutations to the protected Super Admin role.
     */
    private function preventSuperAdminModification(Role $role): void
    {
        if ($role->name === 'Super Admin') {
            abort(403, 'The Super Admin role is protected and cannot be modified or deleted.');
        }
    }
}
