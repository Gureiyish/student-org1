<?php

use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertRedirect();
});

test('student users are redirected to their dashboard', function () {
    $user = User::factory()->create(['role' => 'student']);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect(route('student.dashboard'));
});

test('admin users are redirected to their dashboard', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertRedirect(route('admin.dashboard'));
});
