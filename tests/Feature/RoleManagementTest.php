<?php

use App\Models\RoleAuditLog;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

// ── Access Control ─────────────────────────────────────────────────────────────

test('guests cannot access role management routes', function () {
    $this->get(route('system-admin.roles.index'))->assertRedirect(route('login'));
    $this->get(route('system-admin.roles.create'))->assertRedirect(route('login'));
    $this->get(route('system-admin.roles.user-assignments'))->assertRedirect(route('login'));
    $this->get(route('system-admin.permissions.index'))->assertRedirect(route('login'));
});

test('students and non-system-admin users cannot access role management routes', function () {
    $student = User::factory()->create(['role' => 'student']);
    $this->actingAs($student)->get(route('system-admin.roles.index'))->assertForbidden();

    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->get(route('system-admin.roles.index'))->assertForbidden();
});

// ── Role Viewing & Navigation ──────────────────────────────────────────────────

test('system admin can view roles list with inertia', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $this->actingAs($sysAdmin)
        ->get(route('system-admin.roles.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('system-admin/roles/index')
            ->has('roles')
            ->has('allPermissions')
            ->has('auditLogs')
        );
});

test('system admin can view create role page', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $this->actingAs($sysAdmin)
        ->get(route('system-admin.roles.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('system-admin/roles/create')
            ->has('allPermissions')
        );
});

// ── Role Creation ──────────────────────────────────────────────────────────────

test('system admin can create a new role and audit log is created', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $response = $this->actingAs($sysAdmin)->post(route('system-admin.roles.store'), [
        'name' => 'Event Coordinator',
        'description' => 'Oversees campus student events.',
        'permissions' => ['view events', 'create events', 'edit events'],
    ]);

    $response->assertRedirect(route('system-admin.roles.index'));

    $role = Role::where('name', 'Event Coordinator')->first();
    expect($role)->not->toBeNull();
    expect($role->hasPermissionTo('create events'))->toBeTrue();
    expect($role->hasPermissionTo('delete events'))->toBeFalse();

    // Verify audit log
    $log = RoleAuditLog::where('action', 'role_created')
        ->where('subject_label', 'Event Coordinator')
        ->first();

    expect($log)->not->toBeNull();
    expect($log->performed_by)->toBe($sysAdmin->id);
});

// ── Role Update ────────────────────────────────────────────────────────────────

test('system admin can update a role and its permissions', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $role = Role::create(['name' => 'Logistics Head', 'guard_name' => 'web']);
    $role->syncPermissions(['view events']);

    $response = $this->actingAs($sysAdmin)->put(route('system-admin.roles.update', $role), [
        'name' => 'Logistics & Inventory Head',
        'description' => 'Updated description',
        'permissions' => ['view events', 'edit events'],
    ]);

    $response->assertRedirect(route('system-admin.roles.index'));

    $role->refresh();
    expect($role->name)->toBe('Logistics & Inventory Head');
    expect($role->hasPermissionTo('edit events'))->toBeTrue();

    // Verify audit log
    expect(RoleAuditLog::where('action', 'role_updated')->where('subject_id', $role->id)->exists())->toBeTrue();
});

// ── Super Admin Protection ────────────────────────────────────────────────────

test('super admin role cannot be modified or deleted', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();
    $superAdminRole = Role::where('name', 'Super Admin')->first();

    $this->actingAs($sysAdmin)
        ->put(route('system-admin.roles.update', $superAdminRole), [
            'name' => 'Changed Super Admin',
            'permissions' => [],
        ])
        ->assertForbidden();

    $this->actingAs($sysAdmin)
        ->delete(route('system-admin.roles.destroy', $superAdminRole))
        ->assertForbidden();
});

// ── Role Deletion Guard ───────────────────────────────────────────────────────

test('role cannot be deleted if users are currently assigned to it', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $role = Role::create(['name' => 'Active Committee Member', 'guard_name' => 'web']);
    $user = User::factory()->create();
    $user->assignRole($role);

    $this->actingAs($sysAdmin)
        ->delete(route('system-admin.roles.destroy', $role))
        ->assertSessionHas('error');

    expect(Role::where('name', 'Active Committee Member')->exists())->toBeTrue();
});

test('role can be deleted if no users are assigned', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $role = Role::create(['name' => 'Temporary Empty Role', 'guard_name' => 'web']);

    $response = $this->actingAs($sysAdmin)->delete(route('system-admin.roles.destroy', $role));
    $response->assertRedirect(route('system-admin.roles.index'));

    expect(Role::where('name', 'Temporary Empty Role')->exists())->toBeFalse();
});

// ── User-Role Assignment ──────────────────────────────────────────────────────

test('system admin can assign roles to a user', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();
    $student = User::factory()->create(['role' => 'student']);

    $response = $this->actingAs($sysAdmin)->post(
        route('system-admin.roles.users.assign', $student),
        ['roles' => ['Organization President']]
    );

    $response->assertSessionHas('success');

    $student->refresh();
    expect($student->hasRole('Organization President'))->toBeTrue();
    expect($student->hasRole('Student Affairs Admin'))->toBeFalse();

    // Verify audit log
    expect(RoleAuditLog::where('action', 'role_assigned')
        ->where('subject_id', $student->id)
        ->exists()
    )->toBeTrue();
});

test('system admin cannot strip own super admin role', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();
    $sysAdmin->assignRole('Super Admin');

    $response = $this->actingAs($sysAdmin)->post(
        route('system-admin.roles.users.assign', $sysAdmin),
        ['roles' => []]
    );

    $response->assertSessionHas('error');
    expect($sysAdmin->refresh()->hasRole('Super Admin'))->toBeTrue();
});

test('system admin can update both system role tier and granular custom roles in one consolidated flow', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();
    $student = User::factory()->create(['role' => 'student']);

    $response = $this->actingAs($sysAdmin)->post(
        route('system-admin.roles.users.assign', $student),
        [
            'system_role' => 'admin',
            'roles' => ['Student Affairs Admin'],
        ]
    );

    $response->assertSessionHas('success');

    $student->refresh();
    expect($student->role)->toBe('admin');
    expect($student->hasRole('Student Affairs Admin'))->toBeTrue();

    // Verify audit log has recorded both system_role and roles
    $log = RoleAuditLog::where('action', 'role_assigned')
        ->where('subject_id', $student->id)
        ->latest('id')
        ->first();

    expect($log)->not->toBeNull();
    expect($log->payload['before']['system_role'])->toBe('student');
    expect($log->payload['after']['system_role'])->toBe('admin');
    expect($log->payload['after']['roles'])->toContain('Student Affairs Admin');
});

test('system admin cannot demote own account from system administrator tier', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $response = $this->actingAs($sysAdmin)->post(
        route('system-admin.roles.users.assign', $sysAdmin),
        [
            'system_role' => 'student',
        ]
    );

    $response->assertSessionHas('error');
    expect($sysAdmin->refresh()->role)->toBe('system_admin');
});

test('system admin can filter user assignments by system role tier', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();
    User::factory()->create(['name' => 'Specific Student', 'role' => 'student']);
    User::factory()->create(['name' => 'Specific Admin', 'role' => 'admin']);

    $response = $this->actingAs($sysAdmin)->get(
        route('system-admin.roles.user-assignments', ['role' => 'admin'])
    );

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('system-admin/roles/user-assignments')
            ->has('users.data')
        );
});

test('assigning Organization President role grants designated permissions matrix', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();
    $student = User::factory()->create(['role' => 'student']);

    $response = $this->actingAs($sysAdmin)->post(
        route('system-admin.roles.users.assign', $student),
        [
            'roles' => ['Organization President'],
            'permissions' => [
                'submit applications',
                'view applications',
                'edit organizations',
                'view organizations',
                'create events',
                'delete events',
                'edit events',
                'view events',
            ],
        ]
    );

    $response->assertSessionHas('success');

    $student->refresh();
    expect($student->hasRole('Organization President'))->toBeTrue()
        ->and($student->can('submit applications'))->toBeTrue()
        ->and($student->can('view applications'))->toBeTrue()
        ->and($student->can('edit organizations'))->toBeTrue()
        ->and($student->can('view organizations'))->toBeTrue()
        ->and($student->can('create events'))->toBeTrue()
        ->and($student->can('delete events'))->toBeTrue()
        ->and($student->can('edit events'))->toBeTrue()
        ->and($student->can('view events'))->toBeTrue()
        ->and($student->can('manage settings'))->toBeFalse()
        ->and($student->can('manage user roles'))->toBeFalse();
});

test('super admin bypasses all permission checks via Gate before rule', function () {
    $superAdmin = User::factory()->systemAdmin()->create();
    $superAdmin->assignRole('Super Admin');

    expect($superAdmin->can('submit applications'))->toBeTrue()
        ->and($superAdmin->can('arbitrary unseeded capability'))->toBeTrue()
        ->and($superAdmin->can('manage settings'))->toBeTrue();
});
