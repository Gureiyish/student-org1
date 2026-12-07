<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OrganizationApplication extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'acronym',
        'type',
        'category',
        'description',
        'mission_statement',
        'status',
        'faculty_advisor_name',
        'faculty_advisor_email',
        'faculty_advisor_department',
        'faculty_advisor_confirmed',
        'constitution_bylaws',
        'has_non_discrimination_clause',
        'submitted_at',
        'review_deadline_at',
        'reviewed_at',
        'reviewer_id',
    ];

    protected function casts(): array
    {
        return [
            'faculty_advisor_confirmed' => 'boolean',
            'has_non_discrimination_clause' => 'boolean',
            'submitted_at' => 'datetime',
            'review_deadline_at' => 'datetime',
            'reviewed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewer_id');
    }

    public function members(): HasMany
    {
        return $this->hasMany(OrganizationMember::class);
    }

    public function activeMembers(): HasMany
    {
        return $this->hasMany(OrganizationMember::class)->where('is_active', true);
    }

    public function events(): HasMany
    {
        return $this->hasMany(OrganizationEvent::class)->orderBy('planned_date');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(ApplicationReview::class)->latest();
    }

    /**
     * Calculate review deadline 5 business days after submission.
     */
    public static function calculateReviewDeadline(Carbon $startDate, int $businessDays = 5): Carbon
    {
        $date = $startDate->copy();
        $added = 0;

        while ($added < $businessDays) {
            $date->addDay();
            if (! $date->isWeekend()) {
                $added++;
            }
        }

        return $date;
    }

    /**
     * Evaluate rule compliance against official university guidelines.
     *
     * @return array<string, array{title: string, passed: bool, details: string}>
     */
    public function evaluateCompliance(): array
    {
        $activeMemberCount = $this->members()->where('is_active', true)->count();
        $eventCount = $this->events()->count();

        $bylawsValid = ! empty(trim((string) $this->constitution_bylaws)) && strlen(trim((string) $this->constitution_bylaws)) >= 50;
        $advisorValid = (bool) $this->faculty_advisor_confirmed && ! empty($this->faculty_advisor_name) && ! empty($this->faculty_advisor_email);

        return [
            'POL-108.5' => [
                'title' => 'Five (5) Business Day Administrative SLA',
                'passed' => true,
                'details' => 'Student Affairs 5-day review commitment',
            ],
            'POL-201.1' => [
                'title' => 'Minimum Active Membership Threshold',
                'passed' => $activeMemberCount >= 10,
                'details' => "{$activeMemberCount} of 10 active student members registered",
            ],
            'POL-304.2' => [
                'title' => 'Faculty Advisor Endorsement & Consent',
                'passed' => $advisorValid,
                'details' => $this->faculty_advisor_confirmed
                    ? "Signed by {$this->faculty_advisor_name} ({$this->faculty_advisor_department})"
                    : 'Advisor consent pending or incomplete',
            ],
            'POL-402.1' => [
                'title' => 'Mandatory Non-Discrimination Policy Clause',
                'passed' => (bool) $this->has_non_discrimination_clause,
                'details' => $this->has_non_discrimination_clause
                    ? 'Verbatim non-discrimination clause affirmed'
                    : 'Non-discrimination clause agreement missing',
            ],
            'POL-405.3' => [
                'title' => 'Financial Management & Dissolution Bylaws',
                'passed' => $bylawsValid,
                'details' => $bylawsValid
                    ? 'Bylaws submitted'
                    : 'Constitutional bylaws document missing',
            ],
            'POL-501.0' => [
                'title' => 'Semester Event Planning & Risk Assessment',
                'passed' => $eventCount >= 2,
                'details' => "{$eventCount} of 2 planned activities scheduled",
            ],
            'RULE-MEM-01' => [
                'title' => 'Minimum Member Count (≥ 10 Active Members)',
                'passed' => $activeMemberCount >= 10,
                'details' => "{$activeMemberCount} of 10 active student members registered",
            ],
            'RULE-ADV-01' => [
                'title' => 'Faculty Advisor Consent Form',
                'passed' => $advisorValid,
                'details' => $this->faculty_advisor_confirmed
                    ? "Signed by {$this->faculty_advisor_name} ({$this->faculty_advisor_department})"
                    : 'Advisor consent pending or incomplete',
            ],
            'RULE-BYLAW-01' => [
                'title' => 'Constitutional Bylaws & Structure',
                'passed' => $bylawsValid,
                'details' => $bylawsValid
                    ? 'Bylaws submitted'
                    : 'Constitutional bylaws document missing',
            ],
            'RULE-POL-01' => [
                'title' => 'Mandatory Non-Discrimination Policy',
                'passed' => (bool) $this->has_non_discrimination_clause,
                'details' => $this->has_non_discrimination_clause
                    ? 'Policy acknowledged and affirmed'
                    : 'Non-discrimination clause agreement missing',
            ],
            'RULE-EVT-01' => [
                'title' => 'Planned Event Calendar',
                'passed' => $eventCount >= 1,
                'details' => "{$eventCount} planned event(s) scheduled",
            ],
        ];
    }
}
