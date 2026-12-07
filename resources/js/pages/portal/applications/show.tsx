import { ComplianceChecklist } from '@/components/portal/compliance-checklist';
import { SlaBadge } from '@/components/portal/sla-badge';
import { StatusBadge } from '@/components/portal/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import type { MasterRule, OrganizationApplication } from '@/types/portal';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    Calendar,
    CheckCircle2,
    Clock,
    DollarSign,
    FileCheck2,
    FileText,
    GraduationCap,
    MapPin,
    Play,
    RotateCcw,
    ShieldAlert,
    ShieldCheck,
    UserCheck,
    Users,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

interface ShowProps {
    application: OrganizationApplication;
    masterRules: MasterRule[];
    compliance: Record<string, { title: string; passed: boolean; details: string }>;
    isAdmin: boolean;
}

export default function ApplicationShow({
    application,
    masterRules,
    compliance,
    isAdmin,
}: ShowProps) {
    const [activeTab, setActiveTab] = useState<'overview' | 'roster' | 'bylaws' | 'events' | 'compliance' | 'reviews'>('overview');
    
    // Admin Review Dialog State
    const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
    const [decision, setDecision] = useState<'approved' | 'revision_required' | 'rejected'>('approved');
    const [reasons, setReasons] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const activeMemberCount = application.members?.filter((m) => m.is_active).length ?? 0;
    const hasEnoughMembers = activeMemberCount >= 10;
    const latestReview = application.reviews?.[0];

    const handleStartReview = () => {
        router.post(`/portal/applications/${application.id}/start-review`);
    };

    const handleDecisionSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg(null);

        if ((decision === 'revision_required' || decision === 'rejected') && !reasons.trim()) {
            setErrorMsg('Per university workflow rules, specific actionable reasons are required when requesting revisions or rejecting.');
            return;
        }

        setSubmittingReview(true);
        router.post(
            `/portal/applications/${application.id}/decide`,
            {
                decision,
                reasons: reasons.trim(),
                checklist_results: compliance,
            },
            {
                onSuccess: () => {
                    setReviewDialogOpen(false);
                    setReasons('');
                },
                onError: (errors) => {
                    setErrorMsg(errors.reasons || 'Failed to record decision.');
                },
                onFinish: () => setSubmittingReview(false),
            }
        );
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Submissions', href: '/portal/applications' },
                { title: application.name, href: `/portal/applications/${application.id}` },
            ]}
        >
            <Head title={`${application.name} - Organization Details`} />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8 max-w-7xl mx-auto w-full">
                {/* Header Profile Bar */}
                <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-xs space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="space-y-1.5">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                    {application.name}
                                </h1>
                                {application.acronym && (
                                    <Badge variant="outline" className="font-mono text-sm px-2">
                                        {application.acronym}
                                    </Badge>
                                )}
                                <StatusBadge status={application.status} />
                                <Badge variant="secondary" className="capitalize text-xs">
                                    {application.type} Proposal
                                </Badge>
                                <Badge variant="outline" className="capitalize text-xs text-muted-foreground">
                                    {application.category}
                                </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Submitted by {application.user?.name || 'Student Leader'} ({application.user?.email}) •{' '}
                                {application.submitted_at
                                    ? `Submitted on ${new Date(application.submitted_at).toLocaleDateString()}`
                                    : 'Draft (Not Yet Submitted)'}
                            </p>
                        </div>

                        {/* Top Action Buttons */}
                        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                            <SlaBadge deadlineAt={application.review_deadline_at} status={application.status} />

                            {/* Student Edit button if draft or revision_required */}
                            {['draft', 'revision_required'].includes(application.status) && (
                                <Button asChild variant="outline" size="sm" className="text-xs">
                                    <Link href={`/portal/applications/${application.id}/edit`}>
                                        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                                        Edit / Resubmit
                                    </Link>
                                </Button>
                            )}

                            {/* Admin Review Workflow Controls */}
                            {isAdmin && (
                                <>
                                    {application.status === 'submitted' && (
                                        <Button
                                            onClick={handleStartReview}
                                            size="sm"
                                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs gap-1.5"
                                        >
                                            <Play className="h-3.5 w-3.5" />
                                            Begin Administrative Review
                                        </Button>
                                    )}

                                    {['submitted', 'under_review'].includes(application.status) && (
                                        <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
                                            <DialogTrigger asChild>
                                                <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white text-xs gap-1.5">
                                                    <ShieldCheck className="h-3.5 w-3.5" />
                                                    Submit Official Decision
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="sm:max-w-lg">
                                                <DialogHeader>
                                                    <DialogTitle className="text-base font-semibold">
                                                        Administrative Review Decision
                                                    </DialogTitle>
                                                    <DialogDescription className="text-xs">
                                                        Evaluate {application.name} against the official university master rulebook.
                                                    </DialogDescription>
                                                </DialogHeader>

                                                <form onSubmit={handleDecisionSubmit} className="space-y-4 pt-2">
                                                    <div className="space-y-1.5">
                                                        <Label className="text-xs font-semibold">Formal Decision</Label>
                                                        <Select
                                                            value={decision}
                                                            onValueChange={(val: any) => setDecision(val)}
                                                        >
                                                            <SelectTrigger className="w-full text-xs">
                                                                <SelectValue placeholder="Select Decision" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="approved">
                                                                    Approve Organization (Official Recognition)
                                                                </SelectItem>
                                                                <SelectItem value="revision_required">
                                                                    Request Revisions (Actionable Changes Needed)
                                                                </SelectItem>
                                                                <SelectItem value="rejected">
                                                                    Reject Application (Non-Compliant)
                                                                </SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>

                                                    {decision === 'approved' ? (
                                                        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300">
                                                            Approving this submission grants the organization official university recognition, access to campus facility reservations, and student union funding eligibility.
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-1.5">
                                                            <Label className="text-xs font-semibold flex items-center justify-between">
                                                                <span>Actionable Feedback & Reasons (Mandatory)</span>
                                                                <span className="text-[10px] text-muted-foreground">
                                                                    Must state specific guideline violations
                                                                </span>
                                                            </Label>
                                                            <textarea
                                                                rows={4}
                                                                value={reasons}
                                                                onChange={(e) => setReasons(e.target.value)}
                                                                placeholder="Detail the exact issues (e.g. roster has only 8 active members, advisor signature unverified, or missing non-discrimination clause in bylaws)..."
                                                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                                                                required
                                                            />
                                                        </div>
                                                    )}

                                                    {errorMsg && (
                                                        <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                                                            {errorMsg}
                                                        </p>
                                                    )}

                                                    <DialogFooter className="pt-2">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => setReviewDialogOpen(false)}
                                                        >
                                                            Cancel
                                                        </Button>
                                                        <Button
                                                            type="submit"
                                                            size="sm"
                                                            disabled={submittingReview}
                                                            className={
                                                                decision === 'approved'
                                                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                                                    : decision === 'revision_required'
                                                                    ? 'bg-orange-600 hover:bg-orange-700 text-white'
                                                                    : 'bg-rose-600 hover:bg-rose-700 text-white'
                                                            }
                                                        >
                                                            {submittingReview ? 'Submitting...' : 'Record Decision'}
                                                        </Button>
                                                    </DialogFooter>
                                                </form>
                                            </DialogContent>
                                        </Dialog>
                                    )}
                                </>
                            )}
                        </div>
                    </div>

                    {/* Application Lifecycle Progression Stepper */}
                    <div className="pt-2 border-t border-border/40">
                        <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                            <span className="font-semibold text-foreground">Application Lifecycle Flow</span>
                            <span>SLA: 5 Business Days</span>
                        </div>
                        <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                            <div className={`p-2.5 rounded-lg border text-xs ${application.status !== 'draft' ? 'border-primary/40 bg-primary/5 text-foreground' : 'border-border/60 text-muted-foreground'}`}>
                                <div className="font-semibold flex items-center gap-1.5">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                                    1. Submitted
                                </div>
                                <span className="text-[10px] text-muted-foreground block mt-0.5">
                                    {application.submitted_at ? new Date(application.submitted_at).toLocaleDateString() : 'Pending'}
                                </span>
                            </div>

                            <div className={`p-2.5 rounded-lg border text-xs ${['under_review', 'approved', 'revision_required', 'rejected'].includes(application.status) ? 'border-indigo-500/40 bg-indigo-500/5 text-foreground' : 'border-border/60 text-muted-foreground'}`}>
                                <div className="font-semibold flex items-center gap-1.5">
                                    <Clock className="h-3.5 w-3.5 text-indigo-600" />
                                    2. Under Review
                                </div>
                                <span className="text-[10px] text-muted-foreground block mt-0.5">
                                    {application.reviewer?.name || 'Student Affairs'}
                                </span>
                            </div>

                            <div className={`p-2.5 rounded-lg border text-xs ${application.status === 'revision_required' ? 'border-orange-500/50 bg-orange-500/10 text-orange-950 dark:text-orange-200' : ['approved', 'rejected'].includes(application.status) ? 'border-border/60 text-muted-foreground' : 'border-border/60 text-muted-foreground'}`}>
                                <div className="font-semibold flex items-center gap-1.5">
                                    <AlertTriangle className="h-3.5 w-3.5 text-orange-600" />
                                    3. Revision Required
                                </div>
                                <span className="text-[10px] text-muted-foreground block mt-0.5">
                                    {application.status === 'revision_required' ? 'Action Required' : 'Completed / None'}
                                </span>
                            </div>

                            <div className={`p-2.5 rounded-lg border text-xs ${application.status === 'approved' ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200 font-semibold' : application.status === 'rejected' ? 'border-rose-500/50 bg-rose-500/10 text-rose-950 dark:text-rose-200' : 'border-border/60 text-muted-foreground'}`}>
                                <div className="font-semibold flex items-center gap-1.5">
                                    {application.status === 'approved' ? (
                                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                    ) : application.status === 'rejected' ? (
                                        <XCircle className="h-3.5 w-3.5 text-rose-600" />
                                    ) : (
                                        <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground" />
                                    )}
                                    4. Final Decision
                                </div>
                                <span className="text-[10px] text-muted-foreground block mt-0.5">
                                    {application.reviewed_at ? new Date(application.reviewed_at).toLocaleDateString() : 'Awaiting Decision'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Revision Required Prominent Banner */}
                {application.status === 'revision_required' && latestReview && (
                    <div className="rounded-xl border border-orange-500/50 bg-orange-500/10 p-5 space-y-2.5">
                        <div className="flex items-start gap-3">
                            <AlertTriangle className="h-5 w-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5 animate-pulse" />
                            <div className="space-y-1 flex-1">
                                <h3 className="text-sm font-bold text-orange-950 dark:text-orange-200">
                                    Official Administrative Revision Request
                                </h3>
                                <p className="text-xs text-orange-900/80 dark:text-orange-200/80">
                                    Review notes submitted by {latestReview.admin?.name || 'Student Affairs Administrator'} on{' '}
                                    {new Date(latestReview.created_at).toLocaleDateString()}
                                </p>
                                <div className="mt-2 p-3.5 rounded-lg bg-background/90 border border-orange-500/30 text-xs font-mono whitespace-pre-line text-foreground">
                                    {latestReview.reasons}
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end pt-1">
                            <Button asChild size="sm" className="bg-orange-600 hover:bg-orange-700 text-white text-xs">
                                <Link href={`/portal/applications/${application.id}/edit`}>
                                    <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                                    Make Corrections & Resubmit
                                </Link>
                            </Button>
                        </div>
                    </div>
                )}

                {/* Navigation Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto border-b border-border/50 pb-2">
                    {[
                        { key: 'overview', label: 'Overview & Mission', icon: FileText },
                        { key: 'roster', label: `Member Roster (${activeMemberCount}/10)`, icon: Users },
                        { key: 'bylaws', label: 'Constitution & Bylaws', icon: ShieldCheck },
                        { key: 'events', label: `Event Calendar (${application.events?.length ?? 0})`, icon: Calendar },
                        { key: 'compliance', label: 'Rulebook Compliance', icon: FileCheck2 },
                        { key: 'reviews', label: `Review Audit (${application.reviews?.length ?? 0})`, icon: Clock },
                    ].map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.key;
                        return (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key as any)}
                                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                                    isActive
                                        ? 'bg-primary text-primary-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                                }`}
                            >
                                <Icon className="h-3.5 w-3.5" />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* TAB 1: Overview & Profile */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        <Card className="border-border/60">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold">About Organization</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 text-sm">
                                <div>
                                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
                                        Description
                                    </span>
                                    <p className="text-foreground leading-relaxed">{application.description}</p>
                                </div>
                                <div>
                                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
                                        Mission Statement
                                    </span>
                                    <p className="text-foreground leading-relaxed italic bg-muted/40 p-3 rounded-lg border border-border/40">
                                        "{application.mission_statement}"
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="grid gap-6 lg:grid-cols-2 items-start">
                            {/* Faculty Advisor Card */}
                            <Card className="border-border/60">
                                <CardHeader className="pb-3">
                                    <div className="flex items-center justify-between">
                                        <CardTitle className="text-base font-semibold flex items-center gap-2">
                                            <GraduationCap className="h-5 w-5 text-primary" />
                                            Faculty Advisor Consent & Sponsorship
                                        </CardTitle>
                                        <Badge
                                            className={
                                                application.faculty_advisor_confirmed
                                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                                                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30'
                                            }
                                        >
                                            {application.faculty_advisor_confirmed ? 'Consent Confirmed' : 'Consent Missing'}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="text-sm space-y-3">
                                    <div className="grid sm:grid-cols-2 gap-3">
                                        <div className="p-3 rounded-lg bg-muted/30 border border-border/40">
                                            <span className="text-xs text-muted-foreground block">Advisor Full Name</span>
                                            <span className="font-semibold text-foreground">
                                                {application.faculty_advisor_name || 'Not Provided'}
                                            </span>
                                        </div>
                                        <div className="p-3 rounded-lg bg-muted/30 border border-border/40">
                                            <span className="text-xs text-muted-foreground block">Academic Department</span>
                                            <span className="font-semibold text-foreground">
                                                {application.faculty_advisor_department || 'Not Provided'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="p-3 rounded-lg bg-muted/30 border border-border/40">
                                        <span className="text-xs text-muted-foreground block">Advisor University Email</span>
                                        <span className="font-semibold text-foreground">
                                            {application.faculty_advisor_email || 'Not Provided'}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Right Summary Card: Master Rulebook Compliance Check level to Faculty Advisor */}
                            <ComplianceChecklist
                                compliance={compliance}
                                maxPreview={3}
                                showViewButton
                            />
                        </div>
                    </div>
                )}

                {/* TAB 2: Member Roster */}
                {activeTab === 'roster' && (
                    <Card className="border-border/60">
                        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div>
                                <CardTitle className="text-base font-semibold flex items-center gap-2">
                                    <Users className="h-5 w-5 text-primary" />
                                    Active Member Roster
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Official university rules require an active roster of at least 10 enrolled students
                                </CardDescription>
                            </div>
                            <Badge
                                className={
                                    hasEnoughMembers
                                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30 animate-pulse'
                                }
                            >
                                {activeMemberCount} / 10 Active Members ({hasEnoughMembers ? 'Meets Rule' : 'Deficient'})
                            </Badge>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-muted/40 text-muted-foreground font-semibold uppercase tracking-wider text-[11px] border-y border-border/50">
                                        <tr>
                                            <th className="p-3.5 pl-6">Student Name</th>
                                            <th className="p-3.5">Student ID</th>
                                            <th className="p-3.5">University Email</th>
                                            <th className="p-3.5">Officer Role</th>
                                            <th className="p-3.5 pr-6">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/40">
                                        {application.members?.map((member, idx) => (
                                            <tr key={idx} className="hover:bg-muted/20 transition-colors">
                                                <td className="p-3.5 pl-6 font-medium text-foreground">{member.full_name}</td>
                                                <td className="p-3.5 font-mono text-muted-foreground">{member.student_id}</td>
                                                <td className="p-3.5 text-muted-foreground">{member.email}</td>
                                                <td className="p-3.5">
                                                    <Badge variant="outline" className="text-[10px]">
                                                        {member.role}
                                                    </Badge>
                                                </td>
                                                <td className="p-3.5 pr-6">
                                                    <Badge
                                                        className={
                                                            member.is_active
                                                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 text-[10px]'
                                                                : 'bg-muted text-muted-foreground text-[10px]'
                                                        }
                                                    >
                                                        {member.is_active ? 'Active' : 'Inactive'}
                                                    </Badge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* TAB 3: Constitution & Bylaws */}
                {activeTab === 'bylaws' && (
                    <div className="space-y-6">
                        <Card className="border-border/60">
                            <CardHeader className="flex flex-row items-center justify-between pb-3">
                                <div>
                                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                                        <ShieldCheck className="h-5 w-5 text-primary" />
                                        Constitutional Bylaws
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        Submitted governance document, officer responsibilities, and election guidelines
                                    </CardDescription>
                                </div>
                                <Badge
                                    className={
                                        application.has_non_discrimination_clause
                                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30'
                                    }
                                >
                                    {application.has_non_discrimination_clause
                                        ? 'Non-Discrimination Policy Affirmed'
                                        : 'Non-Discrimination Clause Missing'}
                                </Badge>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="p-4 rounded-xl bg-muted/40 border border-border/50 font-mono text-xs leading-relaxed whitespace-pre-line text-foreground">
                                    {application.constitution_bylaws || 'No constitutional bylaws provided.'}
                                </div>

                                <div className="p-3.5 rounded-lg bg-blue-500/10 border border-blue-500/30 text-xs text-blue-950 dark:text-blue-200">
                                    <div className="font-semibold flex items-center gap-1.5 mb-1">
                                        <CheckCircle2 className="h-4 w-4 text-blue-600" />
                                        University Mandatory Non-Discrimination Clause (RULE-POL-01)
                                    </div>
                                    <p className="text-[11px] text-blue-900/80 dark:text-blue-200/80">
                                        "Membership and all participation in this student organization shall be free from discrimination based on race, color, religion, sex, national origin, age, sexual orientation, gender identity, marital status, or disability."
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* TAB 4: Planned Event Calendar */}
                {activeTab === 'events' && (
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="text-base font-semibold flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-primary" />
                                Planned Term Event Calendar
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Proposed student activities, dates, venues, and estimated budget allocations
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {application.events && application.events.length > 0 ? (
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {application.events.map((evt, idx) => (
                                        <div key={idx} className="p-4 rounded-xl border border-border/60 bg-muted/30 space-y-2">
                                            <div className="flex items-start justify-between gap-2">
                                                <h4 className="font-semibold text-sm text-foreground">{evt.title}</h4>
                                                <Badge variant="outline" className="text-xs shrink-0">
                                                    {new Date(evt.planned_date).toLocaleDateString()}
                                                </Badge>
                                            </div>
                                            {evt.description && (
                                                <p className="text-xs text-muted-foreground">{evt.description}</p>
                                            )}
                                            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                                                {evt.venue && (
                                                    <span className="flex items-center gap-1">
                                                        <MapPin className="h-3.5 w-3.5 text-primary/70" />
                                                        {evt.venue}
                                                    </span>
                                                )}
                                                {evt.estimated_budget !== null && (
                                                    <span className="flex items-center gap-1 font-mono">
                                                        <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
                                                        ${Number(evt.estimated_budget).toLocaleString()}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-muted-foreground py-4 text-center">No planned events listed.</p>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* TAB 5: Rulebook Compliance */}
                {activeTab === 'compliance' && (
                    <ComplianceChecklist compliance={compliance} />
                )}

                {/* TAB 6: Review Audit Trail */}
                {activeTab === 'reviews' && (
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="text-base font-semibold flex items-center gap-2">
                                <Clock className="h-5 w-5 text-primary" />
                                Official Review History & Audit Trail
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Complete chronological record of administrative actions, revision notes, and decisions
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {application.reviews && application.reviews.length > 0 ? (
                                <div className="space-y-3">
                                    {application.reviews.map((rev) => (
                                        <div key={rev.id} className="p-4 rounded-xl border border-border/50 bg-muted/20 space-y-2">
                                            <div className="flex items-center justify-between flex-wrap gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold text-xs text-foreground">
                                                        {rev.admin?.name || 'Administrator'}
                                                    </span>
                                                    <Badge variant="outline" className="text-[10px] capitalize">
                                                        {rev.action.replace('_', ' ')}
                                                    </Badge>
                                                </div>
                                                <div className="flex items-center gap-2 text-xs">
                                                    <StatusBadge status={rev.to_status} className="text-[10px] h-4 py-0" />
                                                    <span className="text-muted-foreground text-[11px]">
                                                        {new Date(rev.created_at).toLocaleString()}
                                                    </span>
                                                </div>
                                            </div>
                                            {rev.reasons && (
                                                <p className="text-xs text-muted-foreground whitespace-pre-line bg-background/60 p-3 rounded-lg border border-border/40 font-mono">
                                                    {rev.reasons}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-muted-foreground py-6 text-center">
                                    No administrative actions recorded yet.
                                </p>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
