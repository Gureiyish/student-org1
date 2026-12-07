<?php

use App\Models\OrganizationApplication;
use App\Models\SystemSetting;
use App\Models\User;

// ── Access Control ─────────────────────────────────────────────────────────────

test('guests cannot access system admin routes', function () {
    $this->get(route('system-admin.dashboard'))->assertRedirect(route('login'));
    $this->get(route('system-admin.users'))->assertRedirect(route('login'));
});

test('student users are forbidden from system admin routes', function () {
    $student = User::factory()->create(['role' => 'student']);

    $this->actingAs($student)
        ->get(route('system-admin.dashboard'))
        ->assertForbidden();

    $this->actingAs($student)
        ->get(route('system-admin.users'))
        ->assertForbidden();
});

test('student affairs admin users are forbidden from system admin routes', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get(route('system-admin.dashboard'))
        ->assertForbidden();
});

test('system admin users can access the system admin dashboard', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $this->actingAs($sysAdmin)
        ->get(route('system-admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('system-admin/dashboard')
            ->has('userStats')
            ->has('applicationStats')
            ->has('recentUsers')
            ->has('settings')
        );
});

test('system admin users can access the user management page', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $this->actingAs($sysAdmin)
        ->get(route('system-admin.users'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('system-admin/users')
            ->has('users')
            ->has('filters')
        );
});

// ── Dashboard Redirect ─────────────────────────────────────────────────────────

test('system admin users are redirected to their dashboard from the root dashboard route', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $this->actingAs($sysAdmin)
        ->get(route('dashboard'))
        ->assertRedirect(route('system-admin.dashboard'));
});

// ── User Creation ─────────────────────────────────────────────────────────────

test('system admin can create a new user account across any role', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $response = $this->actingAs($sysAdmin)
        ->post(route('system-admin.users.store'), [
            'name' => 'Prof. Charles Xavier',
            'email' => 'charles@university.edu',
            'password' => 'SecurePass123!',
            'role' => 'admin',
        ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('users', [
        'email' => 'charles@university.edu',
        'role' => 'admin',
    ]);
});

// ── Role Assignment ────────────────────────────────────────────────────────────

test('system admin can update another user role', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();
    $student = User::factory()->create(['role' => 'student']);

    $this->actingAs($sysAdmin)
        ->patch(route('system-admin.users.update', $student), ['role' => 'admin'])
        ->assertRedirect();

    expect($student->fresh()->role)->toBe('admin');
});

test('system admin cannot assign an invalid role', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();
    $student = User::factory()->create(['role' => 'student']);

    $this->actingAs($sysAdmin)
        ->patch(route('system-admin.users.update', $student), ['role' => 'superuser'])
        ->assertSessionHasErrors('role');
});

// ── Activate / Deactivate ──────────────────────────────────────────────────────

test('system admin can deactivate a user', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();
    $student = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($sysAdmin)
        ->post(route('system-admin.users.toggle-active', $student))
        ->assertRedirect();

    expect($student->fresh()->email_verified_at)->toBeNull();
});

test('system admin can reactivate a deactivated user', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();
    $student = User::factory()->create(['email_verified_at' => null]);

    $this->actingAs($sysAdmin)
        ->post(route('system-admin.users.toggle-active', $student))
        ->assertRedirect();

    expect($student->fresh()->email_verified_at)->not->toBeNull();
});

test('system admin cannot deactivate their own account', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $this->actingAs($sysAdmin)
        ->post(route('system-admin.users.toggle-active', $sysAdmin))
        ->assertRedirect()
        ->assertSessionHas('error');
});

// ── User Deletion ──────────────────────────────────────────────────────────────

test('system admin can permanently delete a user', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();
    $student = User::factory()->create(['role' => 'student']);

    $this->actingAs($sysAdmin)
        ->delete(route('system-admin.users.destroy', $student))
        ->assertRedirect();

    $this->assertDatabaseMissing('users', ['id' => $student->id]);
});

test('system admin cannot delete their own account', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $this->actingAs($sysAdmin)
        ->delete(route('system-admin.users.destroy', $sysAdmin))
        ->assertRedirect()
        ->assertSessionHas('error');

    $this->assertDatabaseHas('users', ['id' => $sysAdmin->id]);
});

test('deleting a user nullifies their reviewer references instead of breaking application records', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();
    $reviewer = User::factory()->admin()->create();
    $applicant = User::factory()->create(['role' => 'student']);

    $application = OrganizationApplication::factory()->create([
        'user_id' => $applicant->id,
        'reviewer_id' => $reviewer->id,
    ]);

    $this->actingAs($sysAdmin)
        ->delete(route('system-admin.users.destroy', $reviewer))
        ->assertRedirect();

    expect($application->fresh()->reviewer_id)->toBeNull();
});

// ── System Configuration ───────────────────────────────────────────────────────

test('system admin can update global system parameters', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $this->actingAs($sysAdmin)
        ->post(route('system-admin.settings.update'), [
            'accreditation_window_open' => false,
            'academic_year' => '2027-2028',
            'allow_late_renewals' => true,
        ])
        ->assertRedirect();

    expect(SystemSetting::get('accreditation_window_open'))->toBeFalse()
        ->and(SystemSetting::get('academic_year'))->toBe('2027-2028')
        ->and(SystemSetting::get('allow_late_renewals'))->toBeTrue();
});

test('students cannot submit applications when accreditation window is closed', function () {
    SystemSetting::set('accreditation_window_open', false, 'boolean');
    $student = User::factory()->create(['role' => 'student']);

    $this->actingAs($student)
        ->post(route('portal.applications.store'), [
            'name' => 'Robotics Club',
            'category' => 'academic',
            'description' => 'Test robotics club',
            'mission_statement' => 'Innovate with robots',
            'submit_action' => 'submit',
        ])
        ->assertForbidden();
});

// ── Application Status Override ────────────────────────────────────────────────

test('system admin can override stuck application status', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();
    $applicant = User::factory()->create(['role' => 'student']);
    $application = OrganizationApplication::factory()->create([
        'user_id' => $applicant->id,
        'status' => 'submitted',
    ]);

    $this->actingAs($sysAdmin)
        ->post(route('system-admin.applications.override', $application), [
            'status' => 'approved',
            'reason' => 'Administrative override for campus demonstration accreditation.',
        ])
        ->assertRedirect();

    expect($application->fresh()->status)->toBe('approved');
});

// ── Data Backup Download ───────────────────────────────────────────────────────

test('system admin can download system backup export', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $response = $this->actingAs($sysAdmin)
        ->get(route('system-admin.backup.download'));

    $response->assertOk();
    expect($response->headers->get('content-type'))->toBe('application/json');
});

// ── isAdmin backward compatibility ────────────────────────────────────────────

test('system admin users pass the isAdmin check used by portal review guards', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    expect($sysAdmin->isAdmin())->toBeTrue()
        ->and($sysAdmin->isSystemAdmin())->toBeTrue()
        ->and($sysAdmin->isStudent())->toBeFalse();
});

test('student affairs admin passes isAdmin but not isSystemAdmin', function () {
    $admin = User::factory()->admin()->create();

    expect($admin->isAdmin())->toBeTrue()
        ->and($admin->isSystemAdmin())->toBeFalse();
});
