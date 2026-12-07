<?php

use App\Models\MasterRule;
use App\Models\OrganizationApplication;
use App\Models\User;
use Carbon\Carbon;

beforeEach(function () {
    // Seed master rules
    MasterRule::updateOrCreate(
        ['code' => 'RULE-MEM-01'],
        [
            'category' => 'membership',
            'title' => 'Minimum Active Member Count',
            'description' => 'Organizations must register and maintain an active roster of at least 10 currently enrolled students.',
            'requirement_key' => 'roster_count',
            'threshold_value' => '10',
            'is_mandatory' => true,
            'display_order' => 1,
        ]
    );

    MasterRule::updateOrCreate(
        ['code' => 'RULE-ADV-01'],
        [
            'category' => 'advisor',
            'title' => 'Faculty Advisor Consent',
            'description' => 'Consent form required from full-time faculty or exempt administrative staff.',
            'requirement_key' => 'advisor_consent',
            'threshold_value' => '1',
            'is_mandatory' => true,
            'display_order' => 2,
        ]
    );
});

test('student can view portal dashboard with their applications', function () {
    $student = User::factory()->create(['role' => 'student']);

    $this->actingAs($student)
        ->get(route('student.dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('student-dashboard')
            ->where('isAdmin', false)
            ->has('myApplications')
        );
});

test('admin can view portal dashboard with sla metrics and review queue', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin-dashboard')
            ->where('isAdmin', true)
            ->has('stats')
            ->has('reviewQueue')
        );
});

test('pending student cannot create or submit application proposals and is redirected to student dashboard', function () {
    $pendingStudent = User::factory()->create(['role' => 'student']);

    $this->actingAs($pendingStudent)
        ->get(route('portal.applications.create'))
        ->assertRedirect(route('student.dashboard'))
        ->assertSessionHas('error');

    $this->actingAs($pendingStudent)
        ->post(route('portal.applications.store'), [
            'name' => 'Pending Student Club',
            'type' => 'new',
            'submit_action' => 'draft',
        ])
        ->assertRedirect(route('student.dashboard'))
        ->assertSessionHas('error');
});

test('student can save draft proposal with partial information', function () {
    $student = User::factory()->studentPresident()->create();

    $response = $this->actingAs($student)->post(route('portal.applications.store'), [
        'name' => 'Draft Coding Society',
        'type' => 'new',
        'submit_action' => 'draft',
    ]);

    $app = OrganizationApplication::where('name', 'Draft Coding Society')->first();
    expect($app)->not->toBeNull()
        ->and($app->status)->toBe('draft')
        ->and($app->user_id)->toBe($student->id);

    $response->assertRedirect(route('portal.applications.show', $app->id));
});

test('student can submit proposal with ten or more members and advisor consent', function () {
    $student = User::factory()->studentPresident()->create();

    $members = [];
    for ($i = 1; $i <= 10; $i++) {
        $members[] = [
            'full_name' => "Student Member {$i}",
            'student_id' => "STU-100{$i}",
            'email' => "member{$i}@university.edu",
            'role' => $i === 1 ? 'President' : 'Member',
            'is_active' => true,
        ];
    }

    $events = [
        [
            'title' => 'First General Assembly',
            'planned_date' => Carbon::now()->addDays(10)->toDateString(),
            'venue' => 'Room 101',
            'estimated_budget' => 100,
        ],
    ];

    $response = $this->actingAs($student)->post(route('portal.applications.store'), [
        'name' => 'Autonomous Flight Guild',
        'acronym' => 'AFG',
        'type' => 'new',
        'category' => 'academic',
        'description' => 'A student group dedicated to designing autonomous drones and flight controllers.',
        'mission_statement' => 'Fostering practical aerospace and robotics engineering.',
        'faculty_advisor_name' => 'Dr. Jane Cooper',
        'faculty_advisor_email' => 'jcooper@university.edu',
        'faculty_advisor_department' => 'Aerospace Engineering',
        'faculty_advisor_confirmed' => true,
        'constitution_bylaws' => 'Article I: Name. Article II: Membership is open to all students. Article III: Annual elections.',
        'has_non_discrimination_clause' => true,
        'members' => $members,
        'events' => $events,
        'submit_action' => 'submit',
    ]);

    $app = OrganizationApplication::where('name', 'Autonomous Flight Guild')->first();
    expect($app)->not->toBeNull()
        ->and($app->status)->toBe('submitted')
        ->and($app->submitted_at)->not->toBeNull()
        ->and($app->review_deadline_at)->not->toBeNull()
        ->and($app->members()->count())->toBe(10);

    $response->assertRedirect(route('portal.applications.show', $app->id));
});

test('student cannot submit proposal with fewer than ten active members', function () {
    $student = User::factory()->studentPresident()->create();

    $members = [];
    for ($i = 1; $i <= 8; $i++) { // Only 8 members!
        $members[] = [
            'full_name' => "Student Member {$i}",
            'student_id' => "STU-100{$i}",
            'email' => "member{$i}@university.edu",
            'role' => 'Member',
            'is_active' => true,
        ];
    }

    $response = $this->actingAs($student)->post(route('portal.applications.store'), [
        'name' => 'Under-Enrolled Club',
        'type' => 'new',
        'category' => 'academic',
        'description' => 'A club with insufficient members.',
        'mission_statement' => 'Trying to submit.',
        'faculty_advisor_name' => 'Dr. Jane Cooper',
        'faculty_advisor_email' => 'jcooper@university.edu',
        'faculty_advisor_department' => 'Aerospace Engineering',
        'faculty_advisor_confirmed' => true,
        'constitution_bylaws' => 'Article I: Name. Article II: Membership open to all. Article III: Elections.',
        'has_non_discrimination_clause' => true,
        'members' => $members,
        'events' => [
            ['title' => 'Kickoff', 'planned_date' => Carbon::now()->addDays(5)->toDateString()],
        ],
        'submit_action' => 'submit',
    ]);

    $response->assertSessionHasErrors(['members']);
    expect(OrganizationApplication::where('name', 'Under-Enrolled Club')->exists())->toBeFalse();
});

test('student cannot submit proposal without faculty advisor consent', function () {
    $student = User::factory()->studentPresident()->create();

    $members = [];
    for ($i = 1; $i <= 10; $i++) {
        $members[] = [
            'full_name' => "Student Member {$i}",
            'student_id' => "STU-100{$i}",
            'email' => "member{$i}@university.edu",
            'role' => 'Member',
            'is_active' => true,
        ];
    }

    $response = $this->actingAs($student)->post(route('portal.applications.store'), [
        'name' => 'No Advisor Club',
        'type' => 'new',
        'category' => 'academic',
        'description' => 'A club with missing advisor consent confirmation.',
        'mission_statement' => 'Trying to submit.',
        'faculty_advisor_name' => 'Dr. Jane Cooper',
        'faculty_advisor_email' => 'jcooper@university.edu',
        'faculty_advisor_department' => 'Aerospace Engineering',
        'faculty_advisor_confirmed' => false, // Missing consent!
        'constitution_bylaws' => 'Article I: Name. Article II: Membership open to all. Article III: Elections.',
        'has_non_discrimination_clause' => true,
        'members' => $members,
        'events' => [
            ['title' => 'Kickoff', 'planned_date' => Carbon::now()->addDays(5)->toDateString()],
        ],
        'submit_action' => 'submit',
    ]);

    $response->assertSessionHasErrors(['faculty_advisor_confirmed']);
});

test('submission automatically calculates five business day sla review deadline', function () {
    $start = Carbon::create(2026, 9, 21); // Monday
    $deadline = OrganizationApplication::calculateReviewDeadline($start, 5);

    // Monday + 5 business days = Friday (21 -> 22, 23, 24, 25, 28)
    // 1: Tue 22, 2: Wed 23, 3: Thu 24, 4: Fri 25, 5: Mon 28
    expect($deadline->dayOfWeek)->toBe(Carbon::MONDAY)
        ->and($deadline->toDateString())->toBe('2026-09-28');
});

test('admin can start review and application moves to under review', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student']);

    $app = OrganizationApplication::create([
        'user_id' => $student->id,
        'name' => 'Bio-Engineering Club',
        'type' => 'new',
        'category' => 'academic',
        'description' => 'Bio engineering student association.',
        'mission_statement' => 'Advancing bio tech.',
        'status' => 'submitted',
        'submitted_at' => now(),
    ]);

    $this->actingAs($admin)
        ->post(route('portal.reviews.start', $app->id))
        ->assertRedirect();

    $app->refresh();
    expect($app->status)->toBe('under_review')
        ->and($app->reviewer_id)->toBe($admin->id);
});

test('admin can request revisions with mandatory specific actionable reasons', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student']);

    $app = OrganizationApplication::create([
        'user_id' => $student->id,
        'name' => 'Physics Society',
        'type' => 'new',
        'category' => 'academic',
        'description' => 'Physics enthusiasts.',
        'mission_statement' => 'Explore the cosmos.',
        'status' => 'under_review',
        'submitted_at' => now(),
    ]);

    $this->actingAs($admin)
        ->post(route('portal.reviews.decide', $app->id), [
            'decision' => 'revision_required',
            'reasons' => 'RULE-MEM-01: Roster has only 8 active members; university guidelines require at least 10 active student members.',
        ])
        ->assertRedirect(route('portal.applications.show', $app->id));

    $app->refresh();
    expect($app->status)->toBe('revision_required')
        ->and($app->reviews()->count())->toBe(1)
        ->and($app->reviews()->first()->reasons)->toContain('RULE-MEM-01');
});

test('admin cannot request revisions without stating specific reasons', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student']);

    $app = OrganizationApplication::create([
        'user_id' => $student->id,
        'name' => 'Astronomy Guild',
        'type' => 'new',
        'category' => 'academic',
        'description' => 'Stargazing.',
        'mission_statement' => 'Look at the stars.',
        'status' => 'under_review',
        'submitted_at' => now(),
    ]);

    $response = $this->actingAs($admin)
        ->post(route('portal.reviews.decide', $app->id), [
            'decision' => 'revision_required',
            'reasons' => '', // Empty reasons!
        ]);

    $response->assertSessionHasErrors(['reasons']);
    $app->refresh();
    expect($app->status)->toBe('under_review');
});

test('admin can approve application granting official recognition', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $student = User::factory()->create(['role' => 'student']);

    $app = OrganizationApplication::create([
        'user_id' => $student->id,
        'name' => 'Math Honor Society',
        'type' => 'new',
        'category' => 'academic',
        'description' => 'Mathematical sciences.',
        'mission_statement' => 'Promote mathematics.',
        'status' => 'under_review',
        'submitted_at' => now(),
    ]);

    $this->actingAs($admin)
        ->post(route('portal.reviews.decide', $app->id), [
            'decision' => 'approved',
            'reasons' => 'All criteria satisfied.',
        ])
        ->assertRedirect(route('portal.applications.show', $app->id));

    $app->refresh();
    expect($app->status)->toBe('approved')
        ->and($app->reviewed_at)->not->toBeNull();
});

test('student cannot approve applications or start admin reviews', function () {
    $student = User::factory()->create(['role' => 'student']);

    $app = OrganizationApplication::create([
        'user_id' => $student->id,
        'name' => 'Student Club',
        'type' => 'new',
        'category' => 'academic',
        'description' => 'Test.',
        'mission_statement' => 'Test.',
        'status' => 'submitted',
    ]);

    // Student attempting to start review
    $this->actingAs($student)
        ->post(route('portal.reviews.start', $app->id))
        ->assertForbidden();

    // Student attempting to approve
    $this->actingAs($student)
        ->post(route('portal.reviews.decide', $app->id), [
            'decision' => 'approved',
        ])
        ->assertForbidden();
});

test('anyone authenticated can view master rulebook', function () {
    $student = User::factory()->create(['role' => 'student']);

    $this->actingAs($student)
        ->get(route('portal.rulebook.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('portal/rulebook/index')
            ->has('rules')
        );
});

test('demo persona switcher toggles between admin and student', function () {
    $student = User::factory()->create(['email' => 'student@university.edu', 'role' => 'student']);
    $admin = User::factory()->create(['email' => 'admin@university.edu', 'role' => 'admin']);

    $this->actingAs($student)
        ->post(route('portal.switch-persona'), ['role' => 'admin'])
        ->assertRedirect(route('admin.dashboard'));

    expect(auth()->id())->toBe($admin->id)
        ->and(auth()->user()->isAdmin())->toBeTrue();
});
