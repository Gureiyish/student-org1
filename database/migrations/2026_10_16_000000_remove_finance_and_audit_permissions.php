<?php

use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $permissionsToRemove = [
            'view finance',
            'manage finance',
            'view audit logs',
            'view reports',
            'manage system settings',
        ];

        Permission::whereIn('name', $permissionsToRemove)->delete();

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Re-seed if needed
    }
};
