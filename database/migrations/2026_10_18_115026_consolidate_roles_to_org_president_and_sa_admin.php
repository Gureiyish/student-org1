<?php

use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // 1. Ensure target roles exist
        $orgPresident = Role::firstOrCreate(['name' => 'Organization President', 'guard_name' => 'web']);
        $saAdmin = Role::firstOrCreate(['name' => 'Student Affairs Admin', 'guard_name' => 'web']);

        // 2. Set permissions for Organization President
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
        $orgPresident->syncPermissions(
            Permission::whereIn('name', $orgPresidentPermissions)->get()
        );

        // 3. Set permissions for Student Affairs Admin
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
        $saAdmin->syncPermissions(
            Permission::whereIn('name', $saAdminPermissions)->get()
        );

        // 4. Migrate users from deprecated roles to the merged roles
        $studentPresRole = Role::where('name', 'Student President')->first();
        if ($studentPresRole) {
            foreach ($studentPresRole->users as $user) {
                $user->assignRole($orgPresident);
            }
        }

        $adminRole = Role::where('name', 'Admin')->first();
        if ($adminRole) {
            foreach ($adminRole->users as $user) {
                $user->assignRole($saAdmin);
            }
        }

        // 5. Delete obsolete roles
        $rolesToDelete = [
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

        foreach ($rolesToDelete as $roleName) {
            $role = Role::where('name', $roleName)->first();
            if ($role) {
                $role->syncPermissions([]);
                $role->delete();
            }
        }

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Consolidating roles is an intentional irreversible cleanup
    }
};
