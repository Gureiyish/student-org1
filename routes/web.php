<?php

use App\Http\Controllers\AdminReviewController;
use App\Http\Controllers\MasterRulebookController;
use App\Http\Controllers\OrganizationApplicationController;
use App\Http\Controllers\PersonaSwitchController;
use App\Http\Controllers\PortalDashboardController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\SystemAdminController;
use App\Http\Middleware\RequireSystemAdmin;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['session.auth', 'auth', 'verified'])->group(function () {
    Route::get('dashboard', [PortalDashboardController::class, 'index'])->name('dashboard');
    Route::get('student/dashboard', [PortalDashboardController::class, 'studentDashboard'])->name('student.dashboard');
    Route::get('admin/dashboard', [PortalDashboardController::class, 'adminDashboard'])->name('admin.dashboard');

    // Portal Applications
    Route::get('portal/applications', [OrganizationApplicationController::class, 'index'])->name('portal.applications.index');
    Route::get('portal/applications/create', [OrganizationApplicationController::class, 'create'])->name('portal.applications.create');
    Route::post('portal/applications', [OrganizationApplicationController::class, 'store'])->name('portal.applications.store');
    Route::get('portal/applications/{application}', [OrganizationApplicationController::class, 'show'])->name('portal.applications.show');
    Route::get('portal/applications/{application}/edit', [OrganizationApplicationController::class, 'edit'])->name('portal.applications.edit');
    Route::put('portal/applications/{application}', [OrganizationApplicationController::class, 'update'])->name('portal.applications.update');
    Route::delete('portal/applications/{application}', [OrganizationApplicationController::class, 'destroy'])->name('portal.applications.destroy');

    // Admin Review Actions
    Route::post('portal/applications/{application}/start-review', [AdminReviewController::class, 'startReview'])->name('portal.reviews.start');
    Route::post('portal/applications/{application}/decide', [AdminReviewController::class, 'decide'])->name('portal.reviews.decide');

    // Master Rulebook
    Route::get('portal/rulebook', [MasterRulebookController::class, 'index'])->name('portal.rulebook.index');

    // Demo Persona Switcher
    Route::post('portal/switch-persona', [PersonaSwitchController::class, 'switch'])->name('portal.switch-persona');
});

// ── System Administrator Routes ───────────────────────────────────────────────
// Gated by session-based authentication + 'verified' and the system_admin role middleware.
Route::middleware(['session.auth', 'auth', 'verified', RequireSystemAdmin::class])
    ->prefix('system-admin')
    ->name('system-admin.')
    ->group(function () {
        Route::get('dashboard', [SystemAdminController::class, 'dashboard'])->name('dashboard');
        Route::get('users', [SystemAdminController::class, 'users'])->name('users');
        Route::post('users', [SystemAdminController::class, 'storeUser'])->name('users.store');
        Route::patch('users/{user}', [SystemAdminController::class, 'updateUser'])->name('users.update');
        Route::post('users/{user}/toggle-active', [SystemAdminController::class, 'toggleUserActive'])->name('users.toggle-active');
        Route::delete('users/{user}', [SystemAdminController::class, 'destroyUser'])->name('users.destroy');
        Route::post('settings', [SystemAdminController::class, 'updateSettings'])->name('settings.update');
        Route::post('applications/{application}/override', [SystemAdminController::class, 'overrideApplicationStatus'])->name('applications.override');
        Route::get('backup', [SystemAdminController::class, 'downloadBackup'])->name('backup.download');

        // ── User Role Management ───────────────────────────────────────
        Route::get('roles', [RoleController::class, 'index'])->name('roles.index');
        Route::get('roles/create', [RoleController::class, 'create'])->name('roles.create');
        Route::post('roles', [RoleController::class, 'store'])->name('roles.store');
        Route::get('roles/{role}/edit', [RoleController::class, 'edit'])->name('roles.edit');
        Route::put('roles/{role}', [RoleController::class, 'update'])->name('roles.update');
        Route::delete('roles/{role}', [RoleController::class, 'destroy'])->name('roles.destroy');

        // User ↔ Role assignment
        Route::get('roles/user-assignments', [RoleController::class, 'userRoles'])->name('roles.user-assignments');
        Route::post('roles/users/{user}/assign', [RoleController::class, 'assignRoles'])->name('roles.users.assign');

        // Permissions
        Route::get('permissions', [RoleController::class, 'permissions'])->name('permissions.index');
        Route::post('permissions', [RoleController::class, 'storePermission'])->name('permissions.store');
        Route::delete('permissions/{permission}', [RoleController::class, 'destroyPermission'])->name('permissions.destroy');
    });

require __DIR__.'/settings.php';
