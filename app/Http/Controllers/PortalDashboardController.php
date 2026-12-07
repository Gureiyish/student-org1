<?php

namespace App\Http\Controllers;

use App\Models\ApplicationReview;
use App\Models\MasterRule;
use App\Models\OrganizationApplication;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PortalDashboardController extends Controller
{
    /**
     * Redirect to the correct role-specific dashboard.
     */
    public function index(Request $request): RedirectResponse
    {
        $user = $request->user();

        if ($user?->isSystemAdmin()) {
            return redirect()->route('system-admin.dashboard');
        }

        if ($user?->isAdmin()) {
            return redirect()->route('admin.dashboard');
        }

        return redirect()->route('student.dashboard');
    }

    /**
     * Display the student leader dashboard.
     */
    public function studentDashboard(Request $request): Response
    {
        $user = $request->user();
        $masterRules = MasterRule::orderBy('display_order')->get();

        $myApplications = OrganizationApplication::with(['members', 'events', 'reviews' => fn ($q) => $q->latest()])
            ->withCount(['members as active_members_count' => function ($q) {
                $q->where('is_active', true);
            }])
            ->where('user_id', $user->id)
            ->latest('updated_at')
            ->get();

        $stats = [
            'total' => $myApplications->count(),
            'submitted' => $myApplications->where('status', 'submitted')->count(),
            'underReview' => $myApplications->where('status', 'under_review')->count(),
            'approved' => $myApplications->where('status', 'approved')->count(),
            'revisionRequired' => $myApplications->where('status', 'revision_required')->count(),
            'drafts' => $myApplications->where('status', 'draft')->count(),
        ];

        $revisionsNeeded = $myApplications->where('status', 'revision_required')->values();

        return Inertia::render('student-dashboard', [
            'isAdmin' => false,
            'isPending' => $user->isPending(),
            'isStudentPresident' => $user->isStudentPresident(),
            'stats' => $stats,
            'myApplications' => $myApplications,
            'revisionsNeeded' => $revisionsNeeded,
            'masterRules' => $masterRules,
        ]);
    }

    /**
     * Display the admin dashboard.
     */
    public function adminDashboard(Request $request): Response
    {
        $masterRules = MasterRule::orderBy('display_order')->get();
        $baseQuery = OrganizationApplication::query();

        $stats = [
            'totalApplications' => $baseQuery->count(),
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

        $reviewQueue = OrganizationApplication::with(['user', 'members', 'events'])
            ->withCount(['members as active_members_count' => function ($q) {
                $q->where('is_active', true);
            }])
            ->whereIn('status', ['submitted', 'under_review'])
            ->orderBy('review_deadline_at', 'asc')
            ->take(10)
            ->get();

        $recentReviews = ApplicationReview::with(['application', 'admin'])
            ->latest()
            ->take(6)
            ->get();

        return Inertia::render('admin-dashboard', [
            'isAdmin' => true,
            'stats' => $stats,
            'reviewQueue' => $reviewQueue,
            'recentReviews' => $recentReviews,
            'masterRules' => $masterRules,
        ]);
    }
}
