<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreOrganizationApplicationRequest;
use App\Models\MasterRule;
use App\Models\OrganizationApplication;
use App\Models\SystemSetting;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationApplicationController extends Controller
{
    /**
     * Display a listing of applications.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $query = OrganizationApplication::with(['user', 'reviewer', 'members', 'events'])
            ->withCount(['members as active_members_count' => function ($q) {
                $q->where('is_active', true);
            }]);

        if (! $user->isAdmin()) {
            $query->where('user_id', $user->id);
        }

        // Filtering
        if ($request->filled('status') && $request->input('status') !== 'all') {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('category') && $request->input('category') !== 'all') {
            $query->where('category', $request->input('category'));
        }

        if ($request->filled('type') && $request->input('type') !== 'all') {
            $query->where('type', $request->input('type'));
        }

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('acronym', 'like', "%{$search}%")
                    ->orWhere('faculty_advisor_name', 'like', "%{$search}%");
            });
        }

        $applications = $query->latest('updated_at')->paginate(15)->withQueryString();

        // Calculate statistics
        $baseQuery = OrganizationApplication::query();
        if (! $user->isAdmin()) {
            $baseQuery->where('user_id', $user->id);
        }

        $stats = [
            'totalApplications' => (clone $baseQuery)->count(),
            'pendingReviewCount' => (clone $baseQuery)->where('status', 'submitted')->count(),
            'underReviewCount' => (clone $baseQuery)->where('status', 'under_review')->count(),
            'approvedCount' => (clone $baseQuery)->where('status', 'approved')->count(),
            'revisionRequiredCount' => (clone $baseQuery)->where('status', 'revision_required')->count(),
            'rejectedCount' => (clone $baseQuery)->where('status', 'rejected')->count(),
            'slaUrgentCount' => (clone $baseQuery)
                ->whereIn('status', ['submitted', 'under_review'])
                ->whereNotNull('review_deadline_at')
                ->where('review_deadline_at', '<=', Carbon::now()->addDays(2))
                ->count(),
        ];

        return Inertia::render('portal/applications/index', [
            'applications' => $applications,
            'filters' => $request->only(['status', 'category', 'type', 'search']),
            'stats' => $stats,
            'isAdmin' => $user->isAdmin(),
        ]);
    }

    /**
     * Show the form for creating a new application.
     */
    public function create(Request $request): Response|RedirectResponse
    {
        if ($request->user()?->isPending()) {
            return redirect()->route('student.dashboard')->with('error', 'Your account is pending role assignment by the Super Administrator. You cannot create applications yet.');
        }

        $masterRules = MasterRule::orderBy('display_order')->get();
        $isWindowOpen = (bool) SystemSetting::get('accreditation_window_open', true);

        return Inertia::render('portal/applications/create', [
            'masterRules' => $masterRules,
            'isWindowOpen' => $isWindowOpen,
        ]);
    }

    /**
     * Store a newly created application.
     */
    public function store(StoreOrganizationApplicationRequest $request): RedirectResponse
    {
        $user = $request->user();

        if ($user->isPending()) {
            return redirect()->route('student.dashboard')->with('error', 'Your account is pending role assignment by the Super Administrator. You cannot submit applications yet.');
        }

        // Enforce accreditation window closure for non-admins
        if (! $user->isAdmin() && ! (bool) SystemSetting::get('accreditation_window_open', true)) {
            return back()->with('error', 'The accreditation and renewal window is currently closed by the System Administrator.');
        }

        $validated = $request->validated();
        $submitAction = $request->input('submit_action', 'draft');

        $isSubmitting = $submitAction === 'submit';
        $status = $isSubmitting ? 'submitted' : 'draft';
        $now = Carbon::now();

        $application = DB::transaction(function () use ($validated, $user, $status, $isSubmitting, $now) {
            $app = OrganizationApplication::create([
                'user_id' => $user->id,
                'name' => $validated['name'],
                'acronym' => $validated['acronym'] ?? null,
                'type' => $validated['type'] ?? 'new',
                'category' => $validated['category'] ?? 'academic',
                'description' => $validated['description'] ?? '',
                'mission_statement' => $validated['mission_statement'] ?? '',
                'status' => $status,
                'faculty_advisor_name' => $validated['faculty_advisor_name'] ?? null,
                'faculty_advisor_email' => $validated['faculty_advisor_email'] ?? null,
                'faculty_advisor_department' => $validated['faculty_advisor_department'] ?? null,
                'faculty_advisor_confirmed' => (bool) ($validated['faculty_advisor_confirmed'] ?? false),
                'constitution_bylaws' => $validated['constitution_bylaws'] ?? null,
                'has_non_discrimination_clause' => (bool) ($validated['has_non_discrimination_clause'] ?? false),
                'submitted_at' => $isSubmitting ? $now : null,
                'review_deadline_at' => $isSubmitting ? OrganizationApplication::calculateReviewDeadline($now, 5) : null,
            ]);

            // Save members
            if (! empty($validated['members'])) {
                foreach ($validated['members'] as $memberData) {
                    if (! empty($memberData['full_name']) && ! empty($memberData['student_id'])) {
                        $app->members()->create([
                            'full_name' => $memberData['full_name'],
                            'student_id' => $memberData['student_id'],
                            'email' => $memberData['email'] ?? '',
                            'role' => $memberData['role'] ?? 'Member',
                            'is_active' => (bool) ($memberData['is_active'] ?? true),
                        ]);
                    }
                }
            }

            // Save events
            if (! empty($validated['events'])) {
                foreach ($validated['events'] as $eventData) {
                    if (! empty($eventData['title']) && ! empty($eventData['planned_date'])) {
                        $app->events()->create([
                            'title' => $eventData['title'],
                            'description' => $eventData['description'] ?? null,
                            'planned_date' => $eventData['planned_date'],
                            'venue' => $eventData['venue'] ?? null,
                            'estimated_budget' => $eventData['estimated_budget'] ?? 0,
                        ]);
                    }
                }
            }

            if ($isSubmitting) {
                $app->reviews()->create([
                    'admin_id' => $user->id,
                    'action' => 'submit',
                    'from_status' => 'draft',
                    'to_status' => 'submitted',
                    'reasons' => 'Initial proposal submitted for administrative review.',
                    'checklist_results' => $app->evaluateCompliance(),
                ]);
            }

            return $app;
        });

        $message = $isSubmitting
            ? "Application '{$application->name}' successfully submitted for review! SLA review deadline is 5 business days."
            : "Draft for '{$application->name}' saved successfully.";

        return redirect()->route('portal.applications.show', $application->id)->with('success', $message);
    }

    /**
     * Display the specified application.
     */
    public function show(Request $request, OrganizationApplication $application): Response
    {
        $user = $request->user();

        // Authorization: Admin can view any, student can only view their own
        if (! $user->isAdmin() && $application->user_id !== $user->id) {
            abort(403, 'Unauthorized access to this organization application.');
        }

        $application->load([
            'user',
            'reviewer',
            'members',
            'events',
            'reviews.admin',
        ]);

        $masterRules = MasterRule::orderBy('display_order')->get();
        $compliance = $application->evaluateCompliance();

        return Inertia::render('portal/applications/show', [
            'application' => $application,
            'masterRules' => $masterRules,
            'compliance' => $compliance,
            'isAdmin' => $user->isAdmin(),
        ]);
    }

    /**
     * Show the form for editing the specified application.
     */
    public function edit(Request $request, OrganizationApplication $application): Response
    {
        $user = $request->user();

        // Only the owner can edit, and only if in draft or revision_required state
        if ($application->user_id !== $user->id && ! $user->isAdmin()) {
            abort(403, 'Unauthorized.');
        }

        if (! in_array($application->status, ['draft', 'revision_required'], true) && ! $user->isAdmin()) {
            abort(403, 'This application is currently under review or finalized and cannot be edited.');
        }

        $application->load(['members', 'events', 'reviews.admin']);
        $masterRules = MasterRule::orderBy('display_order')->get();
        $compliance = $application->evaluateCompliance();

        return Inertia::render('portal/applications/edit', [
            'application' => $application,
            'masterRules' => $masterRules,
            'compliance' => $compliance,
        ]);
    }

    /**
     * Update the specified application.
     */
    public function update(StoreOrganizationApplicationRequest $request, OrganizationApplication $application): RedirectResponse
    {
        $user = $request->user();

        if ($application->user_id !== $user->id && ! $user->isAdmin()) {
            abort(403, 'Unauthorized.');
        }

        if (! in_array($application->status, ['draft', 'revision_required'], true) && ! $user->isAdmin()) {
            abort(403, 'This application cannot be modified at this time.');
        }

        $validated = $request->validated();
        $submitAction = $request->input('submit_action', 'draft');
        $isSubmitting = $submitAction === 'submit';
        $now = Carbon::now();

        DB::transaction(function () use ($application, $validated, $isSubmitting, $now, $user) {
            $prevStatus = $application->status;
            $newStatus = $isSubmitting ? 'submitted' : $prevStatus;

            $updateData = [
                'name' => $validated['name'],
                'acronym' => $validated['acronym'] ?? null,
                'type' => $validated['type'] ?? $application->type,
                'category' => $validated['category'] ?? $application->category,
                'description' => $validated['description'] ?? $application->description,
                'mission_statement' => $validated['mission_statement'] ?? $application->mission_statement,
                'faculty_advisor_name' => $validated['faculty_advisor_name'] ?? null,
                'faculty_advisor_email' => $validated['faculty_advisor_email'] ?? null,
                'faculty_advisor_department' => $validated['faculty_advisor_department'] ?? null,
                'faculty_advisor_confirmed' => (bool) ($validated['faculty_advisor_confirmed'] ?? false),
                'constitution_bylaws' => $validated['constitution_bylaws'] ?? null,
                'has_non_discrimination_clause' => (bool) ($validated['has_non_discrimination_clause'] ?? false),
            ];

            if ($isSubmitting) {
                $updateData['status'] = 'submitted';
                $updateData['submitted_at'] = $now;
                $updateData['review_deadline_at'] = OrganizationApplication::calculateReviewDeadline($now, 5);
            }

            $application->update($updateData);

            // Re-sync members
            if (isset($validated['members'])) {
                $application->members()->delete();
                foreach ($validated['members'] as $memberData) {
                    if (! empty($memberData['full_name']) && ! empty($memberData['student_id'])) {
                        $application->members()->create([
                            'full_name' => $memberData['full_name'],
                            'student_id' => $memberData['student_id'],
                            'email' => $memberData['email'] ?? '',
                            'role' => $memberData['role'] ?? 'Member',
                            'is_active' => (bool) ($memberData['is_active'] ?? true),
                        ]);
                    }
                }
            }

            // Re-sync events
            if (isset($validated['events'])) {
                $application->events()->delete();
                foreach ($validated['events'] as $eventData) {
                    if (! empty($eventData['title']) && ! empty($eventData['planned_date'])) {
                        $application->events()->create([
                            'title' => $eventData['title'],
                            'description' => $eventData['description'] ?? null,
                            'planned_date' => $eventData['planned_date'],
                            'venue' => $eventData['venue'] ?? null,
                            'estimated_budget' => $eventData['estimated_budget'] ?? 0,
                        ]);
                    }
                }
            }

            if ($isSubmitting) {
                $application->reviews()->create([
                    'admin_id' => $user->id,
                    'action' => 'resubmit',
                    'from_status' => $prevStatus,
                    'to_status' => 'submitted',
                    'reasons' => 'Applicant updated required documentation and resubmitted for review.',
                    'checklist_results' => $application->evaluateCompliance(),
                ]);
            }
        });

        $msg = $isSubmitting
            ? 'Application resubmitted successfully! The 5-business-day review clock has been reset.'
            : 'Changes saved successfully.';

        return redirect()->route('portal.applications.show', $application->id)->with('success', $msg);
    }

    /**
     * Delete the specified application (admin only).
     * Cascades to members, events, and review records.
     */
    public function destroy(Request $request, OrganizationApplication $application): RedirectResponse
    {
        if (! $request->user()->isAdmin()) {
            abort(403, 'Only administrators may delete applications.');
        }

        $name = $application->name;

        DB::transaction(function () use ($application) {
            $application->members()->delete();
            $application->events()->delete();
            $application->reviews()->delete();
            $application->delete();
        });

        return redirect()->route('portal.applications.index')->with('success', "Application \"{$name}\" has been permanently deleted.");
    }
}
