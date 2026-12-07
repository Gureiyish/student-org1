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
            if (! Schema::hasColumn('users', 'role')) {
                $table->string('role')->default('student')->after('email'); // 'student' or 'admin'
            }
        });

        Schema::create('master_rules', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique(); // e.g. RULE-MEM-01
            $table->string('category'); // membership, advisor, bylaws, events, policy
            $table->string('title');
            $table->text('description');
            $table->string('requirement_key'); // roster_count, advisor_consent, constitution_bylaws, non_discrimination, event_calendar
            $table->string('threshold_value')->nullable(); // e.g. 10
            $table->boolean('is_mandatory')->default(true);
            $table->integer('display_order')->default(0);
            $table->timestamps();
        });

        Schema::create('organization_applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('acronym')->nullable();
            $table->enum('type', ['new', 'renewal'])->default('new');
            $table->string('category'); // academic, cultural, service, sports, arts, special_interest
            $table->text('description');
            $table->text('mission_statement');
            $table->enum('status', [
                'draft',
                'submitted',
                'under_review',
                'revision_required',
                'approved',
                'rejected',
            ])->default('draft');

            // Faculty Advisor details & consent
            $table->string('faculty_advisor_name')->nullable();
            $table->string('faculty_advisor_email')->nullable();
            $table->string('faculty_advisor_department')->nullable();
            $table->boolean('faculty_advisor_confirmed')->default(false);

            // Constitution & Bylaws
            $table->longText('constitution_bylaws')->nullable();
            $table->boolean('has_non_discrimination_clause')->default(false);

            // Lifecycle & SLA fields
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('review_deadline_at')->nullable(); // 5 business days after submission
            $table->timestamp('reviewed_at')->nullable();
            $table->foreignId('reviewer_id')->nullable()->constrained('users')->nullOnDelete();

            $table->timestamps();
        });

        Schema::create('organization_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_application_id')->constrained('organization_applications')->cascadeOnDelete();
            $table->string('full_name');
            $table->string('student_id');
            $table->string('email');
            $table->string('role')->default('Member'); // President, Vice President, Treasurer, Secretary, Member
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('organization_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_application_id')->constrained('organization_applications')->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->date('planned_date');
            $table->string('venue')->nullable();
            $table->decimal('estimated_budget', 10, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('application_reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_application_id')->constrained('organization_applications')->cascadeOnDelete();
            $table->foreignId('admin_id')->constrained('users')->cascadeOnDelete();
            $table->string('action'); // start_review, request_revision, approve, reject
            $table->string('from_status');
            $table->string('to_status');
            $table->text('reasons')->nullable(); // Actionable feedback required for revision/rejection
            $table->json('checklist_results')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('application_reviews');
        Schema::dropIfExists('organization_events');
        Schema::dropIfExists('organization_members');
        Schema::dropIfExists('organization_applications');
        Schema::dropIfExists('master_rules');

        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'role')) {
                $table->dropColumn('role');
            }
        });
    }
};
