<?php

use App\Models\User;

require_once dirname(__DIR__, 2).'/app/Http/Middleware/auth_check.php';

test('guests attempting direct URL access to system admin dashboard are redirected to login', function () {
    $response = $this->get('/system-admin/dashboard');

    $response->assertRedirect(route('login'));
});

test('guests attempting direct URL access to admin dashboard are redirected to login', function () {
    $response = $this->get('/admin/dashboard');

    $response->assertRedirect(route('login'));
});

test('guests attempting direct URL access to student dashboard are redirected to login', function () {
    $response = $this->get('/student/dashboard');

    $response->assertRedirect(route('login'));
});

test('guests attempting direct URL access to portal applications are redirected to login', function () {
    $response = $this->get('/portal/applications');

    $response->assertRedirect(route('login'));
});

test('successful authentication sets user_id, role, and auth status in session variables', function () {
    $user = User::factory()->create([
        'email' => 'student.applicant@university.edu',
        'password' => bcrypt('password'),
        'role' => 'student',
    ]);

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertSessionHas('user_id', $user->id);
    $response->assertSessionHas('role', 'student');
    $response->assertSessionHas('is_authenticated', true);
    $response->assertSessionHas('auth_status', 'authenticated');
});

test('logging out clears session authentication variables', function () {
    $user = User::factory()->create(['role' => 'student']);

    $this->actingAs($user)
        ->withSession([
            'user_id' => $user->id,
            'role' => $user->role,
            'is_authenticated' => true,
            'auth_status' => 'authenticated',
        ]);

    $response = $this->post(route('logout'));

    $this->assertGuest();
    $response->assertSessionMissing('user_id');
    $response->assertSessionMissing('role');
    $response->assertSessionMissing('is_authenticated');
    $response->assertSessionMissing('auth_status');
});

test('students directly accessing system admin dashboard receive 403 forbidden', function () {
    $student = User::factory()->create(['role' => 'student']);

    $this->actingAs($student)
        ->get('/system-admin/dashboard')
        ->assertForbidden();
});

test('students directly accessing admin dashboard are redirected to dashboard with error', function () {
    $student = User::factory()->create(['role' => 'student']);

    $response = $this->actingAs($student)->get('/admin/dashboard');

    $response->assertRedirect(route('dashboard'));
    $response->assertSessionHas('error');
});

test('admin users can access admin dashboard directly', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->get('/admin/dashboard');

    $response->assertOk();
});

test('system admin users can access system admin dashboard directly', function () {
    $sysAdmin = User::factory()->systemAdmin()->create();

    $response = $this->actingAs($sysAdmin)->get('/system-admin/dashboard');

    $response->assertOk();
});

test('auth_check function succeeds when session and role match', function () {
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin);

    session([
        'user_id' => $admin->id,
        'role' => $admin->role,
        'is_authenticated' => true,
    ]);

    $result = auth_check(['admin', 'system_admin']);

    expect($result)->toBeTrue();
});
