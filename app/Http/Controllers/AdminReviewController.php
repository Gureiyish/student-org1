<?php

namespace App\Http\Controllers;

use App\Http\Requests\AdminReviewDecisionRequest;
use App\Models\ApplicationReview;
use App\Models\OrganizationApplication;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminReviewController extends Controller
{
    /**
     * Start administrative review for an application.
     */
    public function startReview(Request $request, OrganizationApplication $application): RedirectResponse
    {
        $user = $request->user();

        if (! $user->isAdmin()) {
            abort(403, 'Only administrators may initiate application reviews.');
        }

        if (! in_array($application->status, ['submitted', 'revision_required'], true)) {
            return back()->with('error', "Application is in '{$application->status}' state and cannot be transitioned to Under Review.");
        }

        DB::transaction(function () use ($application, $user) {
            $fromStatus = $application->status;
            $application->update([
                'status' => 'under_review',
                'reviewer_id' => $user->id,
            ]);

            ApplicationReview::create([
                'organization_application_id' => $application->id,
                'admin_id' => $user->id,
                'action' => 'start_review',
                'from_status' => $fromStatus,
                'to_status' => 'under_review',
                'reasons' => "Review process initiated by {$user->name} against university guidelines.",
                'checklist_results' => $application->evaluateCompliance(),
            ]);
        });

        return back()->with('success', "Review started for '{$application->name}'. Application is now Under Review.");
    }

    /**
     * Make a formal administrative review decision (Approve, Request Revision, or Reject).
     */
    public function decide(AdminReviewDecisionRequest $request, OrganizationApplication $application): RedirectResponse
    {
        $user = $request->user();
        $decision = $request->input('decision'); // approved, revision_required, rejected
        $reasons = $request->input('reasons');
        $checklistResults = $request->input('checklist_results') ?? $application->evaluateCompliance();
        $now = Carbon::now();

        DB::transaction(function () use ($application, $user, $decision, $reasons, $checklistResults, $now) {
            $fromStatus = $application->status;

            $application->update([
                'status' => $decision,
                'reviewed_at' => $now,
                'reviewer_id' => $user->id,
            ]);

            $actionMap = [
                'approved' => 'approve',
                'revision_required' => 'request_revision',
                'rejected' => 'reject',
            ];

            ApplicationReview::create([
                'organization_application_id' => $application->id,
                'admin_id' => $user->id,
                'action' => $actionMap[$decision] ?? 'review_decision',
                'from_status' => $fromStatus,
                'to_status' => $decision,
                'reasons' => $reasons,
                'checklist_results' => $checklistResults,
            ]);
        });

        $statusLabels = [
            'approved' => 'Approved',
            'revision_required' => 'Marked as Revision Required',
            'rejected' => 'Rejected',
        ];

        return redirect()->route('portal.applications.show', $application->id)
            ->with('success', "Decision recorded! Organization application '{$application->name}' is now {$statusLabels[$decision]}.");
    }
}
