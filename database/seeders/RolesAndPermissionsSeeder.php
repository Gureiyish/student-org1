<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Seed the default student organization roles and permissions.
     *
     * This seeder is idempotent: running it multiple times is safe.
     */
    public function run(): void
    {
        // Reset cached roles/permissions
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // ── Permissions ────────────────────────────────────────────────
        $permissions = [
            // Organization management
            'view organizations',
            'create organizations',
            'edit organizations',
            'delete organizations',
            'approve organizations',

            // User management
            'view users',
            'create users',
            'edit users',
            'delete users',
            'manage users',
            'manage user roles',

            // Role & permission management
            'view roles',
            'create roles',
            'edit roles',
            'delete roles',
            'manage roles',
            'manage permissions',

            // System Governance
            'manage settings',

            // Application / accreditation workflow
            'submit applications',
            'view applications',
            'review applications',
            'approve applications',
            'reject applications',
            'override applications',

            // Events
            'view events',
            'create events',
            'edit events',
            'delete events',
        ];

        foreach ($permissions as $permissionName) {
            Permission::firstOrCreate(
                ['name' => $permissionName, 'guard_name' => 'web'],
            );
        }

        // ── The Roles ──────────────────────────────────────────────────
        // Clean up obsolete roles if present
        $obsoleteRoles = [
            'Admin',
            'Student President',
            'Vice President',
            'Secretary',
            'Treasurer',
            'Auditor',
            'Public Information Officer',
            'Organization Officer',
            'Student Member',
        ];
        foreach ($obsoleteRoles as $oldRole) {
            $role = Role::where('name', $oldRole)->first();
            if ($role) {
                $role->syncPermissions([]);
                $role->delete();
            }
        }

        // 1. Super Admin – all permissions (platform & full system control)
        $superAdmin = Role::firstOrCreate(['name' => 'Super Admin', 'guard_name' => 'web']);
        $superAdmin->syncPermissions(Permission::all());

        // 2. Student Affairs Admin – Student affairs administration & accreditation reviewer
        $saAdmin = Role::firstOrCreate(['name' => 'Student Affairs Admin', 'guard_name' => 'web']);
        $saAdminPermissions = [
            'view organizations',
            'approve organizations',
            'edit organizations',
            'view users',
            'view applications',
            'review applications',
            'approve applications',
            'reject applications',
            'view events',
            'view roles',
        ];
        $saAdmin->syncPermissions($saAdminPermissions);

        // 3. Organization President – Student leader organization head & applicant
        $orgPresident = Role::firstOrCreate(['name' => 'Organization President', 'guard_name' => 'web']);
        $orgPresidentPermissions = [
            'view organizations',
            'create organizations',
            'edit organizations',
            'view users',
            'manage user roles',
            'submit applications',
            'view applications',
            'view events',
            'create events',
            'edit events',
            'delete events',
        ];
        $orgPresident->syncPermissions($orgPresidentPermissions);

        // Assign designated roles to the 3 system users
        if ($sysUser = User::where('email', 'sysadmin@university.edu')->first()) {
            $sysUser->syncRoles([$superAdmin]);
        }
        if ($adminUser = User::where('email', 'admin@university.edu')->first()) {
            $adminUser->syncRoles([$saAdmin]);
        }
        if ($studentUser = User::where('email', 'student@university.edu')->first()) {
            $studentUser->syncRoles([$orgPresident]);
        }
    }
}
