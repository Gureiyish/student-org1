<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('role_audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('performed_by')->constrained('users')->cascadeOnDelete();
            $table->string('action'); // role_created, role_updated, role_deleted, role_assigned, role_revoked, permission_synced
            $table->string('subject_type')->nullable(); // 'role' or 'user'
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->string('subject_label')->nullable(); // role name or user name
            $table->json('payload')->nullable(); // before/after or extra metadata
            $table->timestamps();

            $table->index(['subject_type', 'subject_id']);
            $table->index('action');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('role_audit_logs');
    }
};
