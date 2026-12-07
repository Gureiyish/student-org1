<?php

namespace Database\Seeders;

use App\Models\MasterRule;
use App\Models\OrganizationApplication;
use App\Models\SystemSetting;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class StudentOrgSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Seed Master Rulebook with Official POL Rules
        $rules = [
            [
                'code' => 'POL-108.5',
                'category' => 'sla',
                'title' => 'Five (5) Business Day Administrative SLA',
                'description' => 'The Student Affairs Office is obligated to evaluate and issue a formal determination (Under Review, Approved, or Revision Required with explicit itemized rationale) within five (5) business days of official submission.',
                'requirement_key' => 'review_sla',
                'threshold_value' => '5',
                'is_mandatory' => true,
                'display_order' => 1,
            ],
            [
                'code' => 'POL-201.1',
                'category' => 'membership',
                'title' => 'Minimum Active Membership Threshold',
                'description' => 'Every recognized student organization must maintain an active roster of at least ten (10) currently matriculated university students in good academic standing. At least four distinct executive roles (President, Vice President, Treasurer, Secretary) must be filled by enrolled students.',
                'requirement_key' => 'roster_count',
                'threshold_value' => '10',
                'is_mandatory' => true,
                'display_order' => 2,
            ],
            [
                'code' => 'POL-304.2',
                'category' => 'advisor',
                'title' => 'Faculty Advisor Endorsement & Consent',
                'description' => 'All student organizations must be sponsored by a full-time university faculty or exempt staff member. The advisor must electronically endorse the organization charter, agree to supervise fiscal accountability, and verify their campus department affiliation.',
                'requirement_key' => 'advisor_consent',
                'threshold_value' => '1',
                'is_mandatory' => true,
                'display_order' => 3,
            ],
            [
                'code' => 'POL-402.1',
                'category' => 'policy',
                'title' => 'Mandatory Non-Discrimination Policy Clause',
                'description' => 'The organization constitution must contain the verbatim university non-discrimination clause in Article III (Membership). No organization constitution will be approved without this exact language.',
                'requirement_key' => 'non_discrimination',
                'threshold_value' => 'true',
                'is_mandatory' => true,
                'display_order' => 4,
            ],
            [
                'code' => 'POL-405.3',
                'category' => 'bylaws',
                'title' => 'Financial Management & Dissolution Bylaws',
                'description' => 'The constitution must articulate financial operating procedures, dues collection policies, and a dissolution clause detailing the liquidation and transfer of assets to the Student Activity Reserve Fund.',
                'requirement_key' => 'constitution_bylaws',
                'threshold_value' => '50',
                'is_mandatory' => true,
                'display_order' => 5,
            ],
            [
                'code' => 'POL-501.0',
                'category' => 'events',
                'title' => 'Semester Event Planning & Risk Assessment',
                'description' => 'Proposals must include an initial planned event calendar detailing at least two (2) prospective campus or community engagements with target dates, venue safety requirements, and estimated operational budgets.',
                'requirement_key' => 'event_calendar',
                'threshold_value' => '2',
                'is_mandatory' => true,
                'display_order' => 6,
            ],
            [
                'code' => 'RULE-MEM-01',
                'category' => 'membership',
                'title' => 'Minimum Active Member Count',
                'description' => 'Organizations must register and maintain an active roster of at least 10 currently enrolled university students with valid student IDs.',
                'requirement_key' => 'roster_count',
                'threshold_value' => '10',
                'is_mandatory' => true,
                'display_order' => 7,
            ],
            [
                'code' => 'RULE-ADV-01',
                'category' => 'advisor',
                'title' => 'Faculty Advisor Consent & Verification',
                'description' => 'Each organization must be sponsored by a full-time university faculty or exempt administrative staff member who affirms consent to advise the group.',
                'requirement_key' => 'advisor_consent',
                'threshold_value' => '1',
                'is_mandatory' => true,
                'display_order' => 8,
            ],
        ];

        foreach ($rules as $ruleData) {
            MasterRule::updateOrCreate(['code' => $ruleData['code']], $ruleData);
        }

        // 2. Seed Users (The system can only have 3 users: Student President, Admin User, and Super Admin)
        $sysAdmin = User::updateOrCreate(
            ['email' => 'sysadmin@university.edu'],
            [
                'name' => 'Super Admin',
                'password' => Hash::make('password'),
                'role' => 'system_admin',
                'email_verified_at' => now(),
            ]
        );

        $admin = User::updateOrCreate(
            ['email' => 'admin@university.edu'],
            [
                'name' => 'Admin User',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );

        $student = User::updateOrCreate(
            ['email' => 'student@university.edu'],
            [
                'name' => 'Student President',
                'password' => Hash::make('password'),
                'role' => 'student',
                'email_verified_at' => now(),
            ]
        );

        // 3. Seed Sample Applications

        // 3a. Application: Robotics Club (Submitted, review due in 3 days)
        $submittedAt = Carbon::now()->subDays(2);
        $deadlineAt = OrganizationApplication::calculateReviewDeadline($submittedAt, 5);

        $app1 = OrganizationApplication::updateOrCreate(
            ['name' => 'Society of Robotics & Autonomous Systems'],
            [
                'user_id' => $student->id,
                'acronym' => 'SRAS',
                'type' => 'new',
                'category' => 'academic',
                'description' => 'A hands-on student chapter focused on designing competitive battlebots, autonomous drones, and hosting university-wide robotics workshops.',
                'mission_statement' => 'To foster student innovation, multidisciplinary engineering collaboration, and practical robotics skills.',
                'status' => 'submitted',
                'faculty_advisor_name' => 'Dr. Robert Lang',
                'faculty_advisor_email' => 'rlang@university.edu',
                'faculty_advisor_department' => 'Electrical & Computer Engineering',
                'faculty_advisor_confirmed' => true,
                'constitution_bylaws' => "ARTICLE I: NAME\nThe name of this organization shall be Society of Robotics & Autonomous Systems (SRAS).\n\nARTICLE II: PURPOSE\nThe purpose is to advance robotics education and research on campus through student competitions.\n\nARTICLE III: MEMBERSHIP\nMembership is open to all enrolled students without restriction.\n\nARTICLE IV: OFFICERS\nOfficers shall consist of President, Vice President, Lead Hardware Engineer, and Treasurer, elected annually in April.\n\nARTICLE V: MEETINGS\nGeneral body meetings shall occur bi-weekly on Wednesday evenings.",
                'has_non_discrimination_clause' => true,
                'submitted_at' => $submittedAt,
                'review_deadline_at' => $deadlineAt,
            ]
        );

        $members1 = [
            ['full_name' => 'Alex Rivera', 'student_id' => 'STU-10291', 'email' => 'student@university.edu', 'role' => 'President'],
            ['full_name' => 'Elena Rostova', 'student_id' => 'STU-10292', 'email' => 'erostova@university.edu', 'role' => 'Vice President'],
            ['full_name' => 'Kenji Sato', 'student_id' => 'STU-10293', 'email' => 'ksato@university.edu', 'role' => 'Treasurer'],
            ['full_name' => 'Maya Patel', 'student_id' => 'STU-10294', 'email' => 'mpatel@university.edu', 'role' => 'Secretary'],
            ['full_name' => 'Jordan Brooks', 'student_id' => 'STU-10295', 'email' => 'jbrooks@university.edu', 'role' => 'Member'],
            ['full_name' => 'Samantha Lee', 'student_id' => 'STU-10296', 'email' => 'slee@university.edu', 'role' => 'Member'],
            ['full_name' => 'Devon Vance', 'student_id' => 'STU-10297', 'email' => 'dvance@university.edu', 'role' => 'Member'],
            ['full_name' => 'Chloe Nguyen', 'student_id' => 'STU-10298', 'email' => 'cnguyen@university.edu', 'role' => 'Member'],
            ['full_name' => 'Tariq Al-Mansoor', 'student_id' => 'STU-10299', 'email' => 'talmansoor@university.edu', 'role' => 'Member'],
            ['full_name' => 'Liam O\'Connor', 'student_id' => 'STU-10300', 'email' => 'loconnor@university.edu', 'role' => 'Member'],
            ['full_name' => 'Zoe Washington', 'student_id' => 'STU-10301', 'email' => 'zwashington@university.edu', 'role' => 'Member'],
        ];
        $app1->members()->delete();
        foreach ($members1 as $m) {
            $app1->members()->create($m);
        }

        $app1->events()->delete();
        $app1->events()->createMany([
            [
                'title' => 'Fall Autonomous Drone Showcase & Kickoff',
                'description' => 'Demonstration of student flight controllers and introduction for new members.',
                'planned_date' => Carbon::now()->addDays(14)->toDateString(),
                'venue' => 'Engineering Quad Hall B',
                'estimated_budget' => 350.00,
            ],
            [
                'title' => 'Intro to ROS2 (Robot Operating System) Workshop',
                'description' => 'Hands-on coding tutorial for beginner robotics students.',
                'planned_date' => Carbon::now()->addDays(28)->toDateString(),
                'venue' => 'Informatics Lab 204',
                'estimated_budget' => 120.00,
            ],
        ]);

        // 3b. Application: Environmental Coalition (Under Review)
        $submittedAt2 = Carbon::now()->subDays(1);
        $deadlineAt2 = OrganizationApplication::calculateReviewDeadline($submittedAt2, 5);

        $app2 = OrganizationApplication::updateOrCreate(
            ['name' => 'University Environmental Action Coalition'],
            [
                'user_id' => $student->id,
                'acronym' => 'UEAC',
                'type' => 'new',
                'category' => 'service',
                'description' => 'Campus community dedicated to campus sustainability, tree planting, composting initiatives, and environmental advocacy.',
                'mission_statement' => 'To make our university carbon-neutral and educate future leaders on climate stewardship.',
                'status' => 'under_review',
                'faculty_advisor_name' => 'Prof. Maria Santos',
                'faculty_advisor_email' => 'msantos@university.edu',
                'faculty_advisor_department' => 'Environmental Sciences & Policy',
                'faculty_advisor_confirmed' => true,
                'constitution_bylaws' => "ARTICLE I: NAME\nUniversity Environmental Action Coalition (UEAC).\n\nARTICLE II: MISSION\nTo drive environmental stewardship across campus dorms, dining halls, and academic facilities.\n\nARTICLE III: MEMBERSHIP\nOpen to all students with active enrollment.\n\nARTICLE IV: GOVERNANCE\nSteering committee of 4 co-directors elected each spring.\n\nARTICLE V: AMENDMENTS\nBylaws amended by two-thirds general body vote.",
                'has_non_discrimination_clause' => true,
                'submitted_at' => $submittedAt2,
                'review_deadline_at' => $deadlineAt2,
                'reviewer_id' => $admin->id,
            ]
        );

        $members2 = [
            ['full_name' => 'Marcus Chen', 'student_id' => 'STU-20101', 'email' => 'marcus@university.edu', 'role' => 'President'],
            ['full_name' => 'Hanna Weber', 'student_id' => 'STU-20102', 'email' => 'hweber@university.edu', 'role' => 'Vice President'],
            ['full_name' => 'Aisha Touré', 'student_id' => 'STU-20103', 'email' => 'atoure@university.edu', 'role' => 'Treasurer'],
            ['full_name' => 'Lucas Silva', 'student_id' => 'STU-20104', 'email' => 'lsilva@university.edu', 'role' => 'Secretary'],
            ['full_name' => 'Grace Kim', 'student_id' => 'STU-20105', 'email' => 'gkim@university.edu', 'role' => 'Member'],
            ['full_name' => 'Noah Bennett', 'student_id' => 'STU-20106', 'email' => 'nbennett@university.edu', 'role' => 'Member'],
            ['full_name' => 'Farah Haddad', 'student_id' => 'STU-20107', 'email' => 'fhaddad@university.edu', 'role' => 'Member'],
            ['full_name' => 'Oliver Wright', 'student_id' => 'STU-20108', 'email' => 'owright@university.edu', 'role' => 'Member'],
            ['full_name' => 'Mia Hernandez', 'student_id' => 'STU-20109', 'email' => 'mhernandez@university.edu', 'role' => 'Member'],
            ['full_name' => 'Ethan Walker', 'student_id' => 'STU-20110', 'email' => 'ewalker@university.edu', 'role' => 'Member'],
        ];
        $app2->members()->delete();
        foreach ($members2 as $m) {
            $app2->members()->create($m);
        }

        $app2->events()->delete();
        $app2->events()->create([
            'title' => 'Campus Green Sweep & Electronic Recycling Day',
            'description' => 'Collection of recyclable electronic goods and clean-up of campus parkways.',
            'planned_date' => Carbon::now()->addDays(20)->toDateString(),
            'venue' => 'Student Union Courtyard',
            'estimated_budget' => 200.00,
        ]);

        $app2->reviews()->create([
            'admin_id' => $admin->id,
            'action' => 'start_review',
            'from_status' => 'submitted',
            'to_status' => 'under_review',
            'reasons' => 'Review commenced by Student Affairs Administrator.',
            'checklist_results' => $app2->evaluateCompliance(),
        ]);

        // 3c. Application: Campus Debate Society (Revision Required)
        $app3 = OrganizationApplication::updateOrCreate(
            ['name' => 'Campus Debate & Forensic Society'],
            [
                'user_id' => $student->id,
                'acronym' => 'CDFS',
                'type' => 'new',
                'category' => 'academic',
                'description' => 'Parliamentary debate, extemporaneous speaking, and competitive regional speech tournaments.',
                'mission_statement' => 'Fostering critical discourse, eloquence, and rigorous intellectual competition.',
                'status' => 'revision_required',
                'faculty_advisor_name' => 'Dr. Victoria Sterling',
                'faculty_advisor_email' => 'vsterling@university.edu',
                'faculty_advisor_department' => 'Philosophy & Political Science',
                'faculty_advisor_confirmed' => true,
                'constitution_bylaws' => "ARTICLE I: NAME - Campus Debate Society\nARTICLE II: OFFICERS - President and Secretary\nARTICLE III: BYLAWS - Incomplete bylaws draft.",
                'has_non_discrimination_clause' => true,
                'submitted_at' => Carbon::now()->subDays(4),
                'review_deadline_at' => OrganizationApplication::calculateReviewDeadline(Carbon::now()->subDays(4), 5),
                'reviewed_at' => Carbon::now()->subDays(1),
                'reviewer_id' => $admin->id,
            ]
        );

        $members3 = [
            ['full_name' => 'Alex Rivera', 'student_id' => 'STU-10291', 'email' => 'student@university.edu', 'role' => 'President'],
            ['full_name' => 'Julian Alvarez', 'student_id' => 'STU-30101', 'email' => 'jalvarez@university.edu', 'role' => 'Treasurer'],
            ['full_name' => 'Nora Chen', 'student_id' => 'STU-30102', 'email' => 'nchen@university.edu', 'role' => 'Member'],
            ['full_name' => 'Benjamin Ross', 'student_id' => 'STU-30103', 'email' => 'bross@university.edu', 'role' => 'Member'],
            ['full_name' => 'Leila Farooq', 'student_id' => 'STU-30104', 'email' => 'lfarooq@university.edu', 'role' => 'Member'],
            ['full_name' => 'Gabriel Torres', 'student_id' => 'STU-30105', 'email' => 'gtorres@university.edu', 'role' => 'Member'],
            ['full_name' => 'Amira Jackson', 'student_id' => 'STU-30106', 'email' => 'ajackson@university.edu', 'role' => 'Member'],
            ['full_name' => 'Dominic King', 'student_id' => 'STU-30107', 'email' => 'dking@university.edu', 'role' => 'Member'],
        ]; // Only 8 members!
        $app3->members()->delete();
        foreach ($members3 as $m) {
            $app3->members()->create($m);
        }

        $app3->events()->delete();
        $app3->events()->create([
            'title' => 'Inter-Collegiate Mock Debate Tournament',
            'description' => 'Novice debate scrimmage against neighboring university.',
            'planned_date' => Carbon::now()->addDays(35)->toDateString(),
            'venue' => 'Auditorium Hall C',
            'estimated_budget' => 500.00,
        ]);

        $app3->reviews()->create([
            'admin_id' => $admin->id,
            'action' => 'request_revision',
            'from_status' => 'under_review',
            'to_status' => 'revision_required',
            'reasons' => "Actionable Revisions Required:\n1. RULE-MEM-01 Violation: The current roster lists only 8 active members. Per official university guidelines, a minimum of 10 active student members with valid student IDs must be registered.\n2. RULE-BYLAW-01 Clarification: The submitted bylaws draft is incomplete and lacks officer election procedures and meeting cadence.\nPlease update the roster to at least 10 members and expand your bylaws before resubmitting.",
            'checklist_results' => $app3->evaluateCompliance(),
        ]);

        // 3d. Application: ACM Chapter (Approved Renewal)
        $app4 = OrganizationApplication::updateOrCreate(
            ['name' => 'Association for Computing Machinery (ACM)'],
            [
                'user_id' => $student->id,
                'acronym' => 'ACM',
                'type' => 'renewal',
                'category' => 'academic',
                'description' => 'Official student chapter of ACM hosting hackathons, coding interview prep, and tech company tech talks.',
                'mission_statement' => 'Empower computer science and engineering students with cutting-edge industry skills and community.',
                'status' => 'approved',
                'faculty_advisor_name' => 'Dr. Alan Turing',
                'faculty_advisor_email' => 'aturing@university.edu',
                'faculty_advisor_department' => 'Computer Science Department',
                'faculty_advisor_confirmed' => true,
                'constitution_bylaws' => "ARTICLE I: NAME\nACM Student Chapter.\nARTICLE II: PURPOSE\nAdvancing computing as a science and profession on campus.\nARTICLE III: MEMBERSHIP\nOpen to all university students.\nARTICLE IV: ELECTIONS\nAnnual secret ballot elections in May.\nARTICLE V: CODE OF ETHICS\nAdherence to the international ACM Code of Ethics.",
                'has_non_discrimination_clause' => true,
                'submitted_at' => Carbon::now()->subDays(10),
                'review_deadline_at' => OrganizationApplication::calculateReviewDeadline(Carbon::now()->subDays(10), 5),
                'reviewed_at' => Carbon::now()->subDays(7),
                'reviewer_id' => $admin->id,
            ]
        );

        $members4 = [
            ['full_name' => 'Alex Rivera', 'student_id' => 'STU-10291', 'email' => 'student@university.edu', 'role' => 'President'],
            ['full_name' => 'Maya Lin', 'student_id' => 'STU-40101', 'email' => 'mlin@university.edu', 'role' => 'Vice President'],
            ['full_name' => 'Sean O\'Malley', 'student_id' => 'STU-40102', 'email' => 'somalley@university.edu', 'role' => 'Treasurer'],
            ['full_name' => 'Priya Nair', 'student_id' => 'STU-40103', 'email' => 'pnair@university.edu', 'role' => 'Secretary'],
            ['full_name' => 'Chris Evans', 'student_id' => 'STU-40104', 'email' => 'cevans@university.edu', 'role' => 'Webmaster'],
            ['full_name' => 'Dana Scully', 'student_id' => 'STU-40105', 'email' => 'dscully@university.edu', 'role' => 'Member'],
            ['full_name' => 'Fox Mulder', 'student_id' => 'STU-40106', 'email' => 'fmulder@university.edu', 'role' => 'Member'],
            ['full_name' => 'Luke Skywalker', 'student_id' => 'STU-40107', 'email' => 'lskywalker@university.edu', 'role' => 'Member'],
            ['full_name' => 'Leia Organa', 'student_id' => 'STU-40108', 'email' => 'lorgana@university.edu', 'role' => 'Member'],
            ['full_name' => 'Han Solo', 'student_id' => 'STU-40109', 'email' => 'hsolo@university.edu', 'role' => 'Member'],
            ['full_name' => 'Chewbacca Kashyyyk', 'student_id' => 'STU-40110', 'email' => 'chewie@university.edu', 'role' => 'Member'],
        ];
        $app4->members()->delete();
        foreach ($members4 as $m) {
            $app4->members()->create($m);
        }

        $app4->events()->delete();
        $app4->events()->create([
            'title' => 'Annual 24-Hour Campus Hackathon (HackTheCampus)',
            'description' => 'Flagship coding competition with $5,000 in prizes and sponsor networking.',
            'planned_date' => Carbon::now()->addDays(45)->toDateString(),
            'venue' => 'Innovation Arena & Ballroom',
            'estimated_budget' => 4500.00,
        ]);

        $app4->reviews()->create([
            'admin_id' => $admin->id,
            'action' => 'approve',
            'from_status' => 'under_review',
            'to_status' => 'approved',
            'reasons' => 'All documentation fully verified. Roster exceeds 10 active members, advisor consent reaffirmed, and compliant constitution verified.',
            'checklist_results' => $app4->evaluateCompliance(),
        ]);

        // 5. Seed System Configuration Parameters
        SystemSetting::set('accreditation_window_open', true, 'boolean', 'Controls whether new proposals/renewals can be submitted.');
        SystemSetting::set('academic_year', '2026-2027', 'string', 'Active academic chartering year.');
        SystemSetting::set('allow_late_renewals', false, 'boolean', 'Permits renewal proposals after standard deadline.');
        SystemSetting::set('maintenance_mode', false, 'boolean', 'Puts application creation into maintenance mode.');
    }
}
