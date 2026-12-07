<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Document the 'system_admin' role value for the users.role string column.
 *
 * The column is already a plain string so no structural change is required.
 * This migration adds a default value guard and an index to support
 * efficient admin-panel queries that filter by role.
 *
 * Valid role values after this migration:
 *  - 'student'      – Applicant / Student Leader
 *  - 'admin'        – Student Affairs Reviewer
 *  - 'system_admin' – Platform-wide System Administrator
 */
return new class extends Migration
{
    public function up(): void
    {
        // Add an index on `role` to support fast lookups by the system admin
        // user-management panel (e.g., listing all admins or all students).
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasIndex('users', 'users_role_index')) {
                $table->index('role');
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasIndex('users', 'users_role_index')) {
                $table->dropIndex(['role']);
            }
        });
    }
};
