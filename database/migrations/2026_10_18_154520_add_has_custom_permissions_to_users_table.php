<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('has_custom_permissions')->default(false)->after('role');
        });

        \Illuminate\Support\Facades\DB::table('users')
            ->whereExists(function ($query) {
                $query->select(\Illuminate\Support\Facades\DB::raw(1))
                    ->from('model_has_permissions')
                    ->whereColumn('model_has_permissions.model_id', 'users.id')
                    ->where('model_has_permissions.model_type', \App\Models\User::class);
            })
            ->update(['has_custom_permissions' => true]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('has_custom_permissions');
        });
    }
};
