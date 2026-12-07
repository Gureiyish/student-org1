import { ComplianceChecklist } from '@/components/portal/compliance-checklist';
import { Can } from '@/components/can';
import { SlaBadge } from '@/components/portal/sla-badge';
import { StatusBadge } from '@/components/portal/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { ApplicationReview, MasterRule, OrganizationApplication, PortalDashboardStats } from '@/types/portal';
import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    ArrowRight,
    Calendar,
    CheckCircle2,
    Clock,
    Eye,
    FileCheck2,
    FolderKanban,
    GraduationCap,
    PlusCircle,
    RotateCcw,
    ShieldAlert,
    ShieldCheck,
    Users,
} from 'lucide-react';

interface DashboardProps {
    isAdmin: boolean;
    stats: PortalDashboardStats | any;
    reviewQueue?: OrganizationApplication[];
    recentReviews?: ApplicationReview[];
    myApplications?: OrganizationApplication[];
    revisionsNeeded?: OrganizationApplication[];
    masterRules: MasterRule[];
}

export default function Dashboard({
    isAdmin,
    stats,
    reviewQueue = [],
    recentReviews = [],
    myApplications = [],
    revisionsNeeded = [],
    masterRules = [],
}: DashboardProps) {
    return (
        <AppLayout breadcrumbs={[{ title: isAdmin ? 'Admin Dashboard' : 'Student Dashboard', href: '/dashboard' }]}>
            <Head title={isAdmin ? 'Student Affairs Admin Dashboard' : 'Student Leader Portal'} />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8">
                {/* Admin Persona Dashboard */}
                {isAdmin ? (
                    <>
                        {/* Admin Header */}
                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                            <div className="flex items-center gap-4">
                                <img
                                    src="/images/smart-org-logo.png"
                                    alt="Official SMART ORG Logo"
                                    className="h-14 w-auto shrink-0 object-contain drop-shadow-md"
                                />
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                            Student Affairs Administration
                                        </h1>
                                        <Badge className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800">
                                            Admin Console
                                        </Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Review, approve, or request revisions for student organization proposals under the 5-business-day SLA.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button asChild variant="outline" size="sm" className="border-border bg-card hover:bg-muted">
                                    <Link href="/portal/rulebook">
                                        <ShieldCheck className="mr-1.5 h-4 w-4 text-blue-600" />
                                        Master Rulebook
                                    </Link>
                                </Button>
                                <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700 text-white shadow-xs">
                                    <Link href="/portal/applications">
                                        <FolderKanban className="mr-1.5 h-4 w-4" />
                                        All Submissions
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        {/* Admin Stats Metric Grid */}
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Card className="border-border/60 shadow-xs">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                        Pending Reviews
                                    </CardTitle>
                                    <div className="p-2 rounded-lg bg-amber-500/15 text-amber-600">
                                        <Clock className="h-4 w-4" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold">{stats.pendingReviewCount ?? 0}</div>
                                    <p className="text-xs text-muted-foreground mt-1">Awaiting administrative pickup</p>
                                </CardContent>
                            </Card>

                            <Card className="border-border/60 shadow-xs">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                        Under Review
                                    </CardTitle>
                                    <div className="p-2 rounded-lg bg-indigo-500/15 text-indigo-600">
                                        <FolderKanban className="h-4 w-4" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold">{stats.underReviewCount ?? 0}</div>
                                    <p className="text-xs text-muted-foreground mt-1">Currently being vetted against rules</p>
                                </CardContent>
                            </Card>

                            <Card className="border-border/60 shadow-xs">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                        5-Day SLA Alerts
                                    </CardTitle>
                                    <div className={`p-2 rounded-lg ${(stats.slaUrgentCount ?? 0) > 0 ? 'bg-red-500/15 text-red-600 animate-pulse' : 'bg-muted text-muted-foreground'}`}>
                                        <AlertCircle className="h-4 w-4" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold text-red-600 dark:text-red-400">
                                        {stats.slaUrgentCount ?? 0}
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">Due within 48h or overdue</p>
                                </CardContent>
                            </Card>

                            <Card className="border-border/60 shadow-xs">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                        Recognized Orgs
                                    </CardTitle>
                                    <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-600">
                                        <CheckCircle2 className="h-4 w-4" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                                        {stats.approvedCount ?? 0}
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">Officially sanctioned organizations</p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Priority Review Queue Section */}
                        <Can any={['review applications', 'approve applications']}>
                            <div className="grid gap-6 lg:grid-cols-3">
                            <div className="lg:col-span-2 space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-lg font-semibold tracking-tight">Administrative Review Queue</h2>
                                        <p className="text-xs text-muted-foreground">
                                            Submissions prioritized by 5-business-day review deadline
                                        </p>
                                    </div>
                                    <Button asChild variant="ghost" size="sm">
                                        <Link href="/portal/applications?status=submitted" className="text-xs gap-1">
                                            View all <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    </Button>
                                </div>

                                {reviewQueue.length === 0 ? (
                                    <Card className="p-8 text-center border-dashed">
                                        <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                                            <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                                        </div>
                                        <h3 className="text-sm font-semibold">Review Queue is Clear</h3>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            All student organization submissions have been reviewed within the 5-day SLA.
                                        </p>
                                    </Card>
                                ) : (
                                    <div className="space-y-3">
                                        {reviewQueue.map((app) => (
                                            <Card key={app.id} className="transition-all hover:border-primary/40 hover:shadow-xs">
                                                <CardContent className="p-4 sm:p-5">
                                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                                        <div className="space-y-1">
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <h3 className="font-semibold text-base text-foreground">
                                                                    {app.name}
                                                                </h3>
                                                                {app.acronym && (
                                                                    <Badge variant="outline" className="font-mono text-xs">
                                                                        {app.acronym}
                                                                    </Badge>
                                                                )}
                                                                <StatusBadge status={app.status} />
                                                                <Badge variant="secondary" className="capitalize text-xs">
                                                                    {app.type}
                                                                </Badge>
                                                            </div>
                                                            <p className="text-xs text-muted-foreground line-clamp-1">
                                                                {app.description}
                                                            </p>
                                                            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1 flex-wrap">
                                                                <span className="flex items-center gap-1">
                                                                    <Users className="h-3.5 w-3.5 text-primary/70" />
                                                                    {(app as any).active_members_count ?? app.members?.length ?? 0} active members
                                                                </span>
                                                                <span className="flex items-center gap-1">
                                                                    <GraduationCap className="h-3.5 w-3.5 text-primary/70" />
                                                                    Advisor: {app.faculty_advisor_name || 'Pending'}
                                                                </span>
                                                                <SlaBadge deadlineAt={app.review_deadline_at} status={app.status} />
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
                                                            <Button asChild size="sm" className="w-full sm:w-auto">
                                                                <Link href={`/portal/applications/${app.id}`}>
                                                                    <Eye className="mr-1.5 h-3.5 w-3.5" />
                                                                    Review Submission
                                                                </Link>
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Master Rulebook & Recent Admin Actions */}
                            <div className="space-y-6">
                                <Card className="border-border/60">
                                    <CardHeader className="pb-3">
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                                <ShieldCheck className="h-4 w-4 text-blue-600" />
                                                Master Rulebook Standards
                                            </CardTitle>
                                            <Button asChild variant="ghost" size="sm" className="h-7 text-xs text-blue-600 hover:text-blue-700">
                                                <Link href="/portal/rulebook">Explore</Link>
                                            </Button>
                                        </div>
                                        <CardDescription className="text-xs">
                                            Official criteria all submissions are vetted against
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-2.5 text-xs">
                                        {masterRules.slice(0, 5).map((rule) => (
                                            <div key={rule.id} className="p-2.5 rounded-lg bg-muted/40 border border-border">
                                                <div className="flex items-center justify-between">
                                                    <span className="font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                                                        {rule.code}
                                                    </span>
                                                    <Badge variant="outline" className="text-[10px] h-4">
                                                        Mandatory
                                                    </Badge>
                                                </div>
                                                <div className="font-medium text-foreground mt-1">{rule.title}</div>
                                                <p className="text-muted-foreground text-[11px] mt-0.5 line-clamp-2">
                                                    {rule.description}
                                                </p>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>

                                {/* Recent Activity */}
                                <Card className="border-border/60">
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-primary" />
                                            Recent Review Activity
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3 text-xs">
                                        {recentReviews.length === 0 ? (
                                            <p className="text-muted-foreground text-center py-4">No reviews recorded yet.</p>
                                        ) : (
                                            recentReviews.slice(0, 4).map((rev) => (
                                                <div key={rev.id} className="border-b border-border/40 pb-2.5 last:border-0 last:pb-0">
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-medium text-foreground">
                                                            {rev.application?.name ?? 'Organization'}
                                                        </span>
                                                        <StatusBadge status={rev.to_status} className="text-[10px] h-4 py-0" showIcon={false} />
                                                    </div>
                                                    <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
                                                        {rev.reasons || `Transitioned to ${rev.to_status}`}
                                                    </p>
                                                    <span className="text-[10px] text-muted-foreground/70 block mt-1">
                                                        {new Date(rev.created_at).toLocaleDateString()} by {rev.admin?.name || 'Admin'}
                                                    </span>
                                                </div>
                                            ))
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                        </Can>
                    </>
                ) : (
                    /* Student Leader Persona Dashboard */
                    <>
                        {/* Student Welcome Banner */}
                        <div className="rounded-2xl border border-border/60 bg-gradient-to-r from-blue-500/10 via-indigo-500/5 to-purple-500/10 p-6 md:p-8">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                    <div className="relative shrink-0">
                                        <div className="absolute -inset-1 rounded-2xl bg-blue-500/20 blur-md" />
                                        <img
                                            src="/images/smart-org-logo.png"
                                            alt="Official SMART ORG Logo"
                                            className="relative h-16 w-auto shrink-0 object-contain drop-shadow-md"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <div className="flex items-center gap-2">
                                            <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                                Student Organization Portal
                                            </h1>
                                        </div>
                                        <p className="text-sm text-muted-foreground max-w-2xl">
                                            Draft, prepare, and submit your student organization proposals or annual renewals for Student Affairs Office review.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Can permission="submit applications">
                                        <Button asChild size="default" className="bg-blue-600 hover:bg-blue-700 text-white shadow-xs">
                                            <Link href="/portal/applications/create">
                                                <PlusCircle className="mr-2 h-4 w-4" />
                                                Start New Proposal
                                            </Link>
                                        </Button>
                                    </Can>
                                </div>
                            </div>
                        </div>

                        {/* Revisions Required Action Banner (If any) */}
                        {revisionsNeeded.length > 0 && (
                            <div className="rounded-xl border border-orange-500/40 bg-orange-500/10 p-4 sm:p-5 space-y-3">
                                <div className="flex items-start gap-3">
                                    <AlertTriangle className="h-5 w-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5 animate-pulse" />
                                    <div className="space-y-1 flex-1">
                                        <h2 className="text-sm font-semibold text-orange-950 dark:text-orange-200">
                                            Action Required: {revisionsNeeded.length} Organization Submission{revisionsNeeded.length > 1 ? 's' : ''} Need Revision
                                        </h2>
                                        <p className="text-xs text-orange-900/80 dark:text-orange-200/80">
                                            The Student Affairs Office has reviewed your submission and provided specific feedback. Please review the requested revisions and update your application.
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-2 pt-1">
                                    {revisionsNeeded.map((app) => {
                                        const latestReview = app.reviews?.[0];
                                        return (
                                            <div key={app.id} className="rounded-lg bg-background/80 border border-orange-500/30 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                                <div className="space-y-1">
                                                    <span className="font-semibold text-sm text-foreground">{app.name}</span>
                                                    {latestReview?.reasons && (
                                                        <p className="text-xs text-muted-foreground whitespace-pre-line line-clamp-2">
                                                            <strong className="text-orange-600 dark:text-orange-400">Admin Feedback:</strong> {latestReview.reasons}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 shrink-0">
                                                    <Button asChild size="sm" className="bg-orange-600 hover:bg-orange-700 text-white text-xs">
                                                        <Link href={`/portal/applications/${app.id}/edit`}>
                                                            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                                                            Address Revisions
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Student Metrics */}
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Card className="border-border/60">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
                                        Active Proposals
                                    </CardTitle>
                                    <FolderKanban className="h-4 w-4 text-blue-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stats.total ?? 0}</div>
                                    <p className="text-xs text-muted-foreground mt-1">Total applications submitted or drafted</p>
                                </CardContent>
                            </Card>

                            <Card className="border-border/60">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
                                        In Review
                                    </CardTitle>
                                    <Clock className="h-4 w-4 text-amber-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{(stats.submitted ?? 0) + (stats.underReview ?? 0)}</div>
                                    <p className="text-xs text-muted-foreground mt-1">Protected by 5-business-day SLA</p>
                                </CardContent>
                            </Card>

                            <Card className="border-border/60">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
                                        Revisions Needed
                                    </CardTitle>
                                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                                        {stats.revisionRequired ?? 0}
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">Specific feedback from administrator</p>
                                </CardContent>
                            </Card>

                            <Card className="border-border/60">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">
                                        Approved Orgs
                                    </CardTitle>
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                        {stats.approved ?? 0}
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">Officially university recognized</p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* My Organization Applications */}
                        <div className="grid gap-6 lg:grid-cols-3">
                            <div className="lg:col-span-2 space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-lg font-semibold tracking-tight">My Organization Applications</h2>
                                        <p className="text-xs text-muted-foreground">
                                            Track application lifecycle and administrative reviews
                                        </p>
                                    </div>
                                    <Can permission="submit applications">
                                        <Button asChild variant="outline" size="sm">
                                            <Link href="/portal/applications/create" className="gap-1.5 text-xs">
                                                <PlusCircle className="h-3.5 w-3.5" /> New Submission
                                            </Link>
                                        </Button>
                                    </Can>
                                </div>

                                {myApplications.length === 0 ? (
                                    <Card className="p-8 text-center border-dashed">
                                        <div className="mx-auto w-12 h-12 rounded-full bg-blue-500/10 text-blue-600 flex items-center justify-center mb-3">
                                            <FileCheck2 className="h-6 w-6" />
                                        </div>
                                        <h3 className="text-sm font-semibold">No Applications Drafted Yet</h3>
                                        <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                                            Start your first student organization proposal or renewal by providing an active roster of at least 10 members, advisor consent, and constitutional bylaws.
                                        </p>
                                        <Can permission="submit applications">
                                            <Button asChild size="sm" className="mt-4">
                                                <Link href="/portal/applications/create">Start Proposal Now</Link>
                                            </Button>
                                        </Can>
                                    </Card>
                                ) : (
                                    <div className="space-y-3">
                                        {myApplications.map((app) => (
                                            <Card key={app.id} className="transition-all hover:border-primary/40 hover:shadow-xs">
                                                <CardContent className="p-5">
                                                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                                                        <div className="space-y-2 flex-1">
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <h3 className="font-semibold text-base text-foreground">
                                                                    {app.name}
                                                                </h3>
                                                                {app.acronym && (
                                                                    <Badge variant="outline" className="font-mono text-xs">
                                                                        {app.acronym}
                                                                    </Badge>
                                                                )}
                                                                <StatusBadge status={app.status} />
                                                                <Badge variant="secondary" className="capitalize text-xs">
                                                                    {app.type}
                                                                </Badge>
                                                            </div>
                                                            <p className="text-xs text-muted-foreground line-clamp-2">
                                                                {app.description}
                                                            </p>

                                                            {/* Lifecycle Stepper Bar */}
                                                            <div className="pt-2">
                                                                <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1.5">
                                                                    <span className="font-medium text-foreground">Lifecycle Status:</span>
                                                                    <SlaBadge deadlineAt={app.review_deadline_at} status={app.status} />
                                                                </div>
                                                                <div className="grid grid-cols-4 gap-1.5">
                                                                    <div className={`h-1.5 rounded-full ${app.status !== 'draft' ? 'bg-primary' : 'bg-muted'}`} title="Submitted" />
                                                                    <div className={`h-1.5 rounded-full ${app.status === 'under_review' || app.status === 'approved' || app.status === 'revision_required' ? 'bg-primary' : 'bg-muted'}`} title="Under Review" />
                                                                    <div className={`h-1.5 rounded-full ${app.status === 'revision_required' ? 'bg-orange-500' : app.status === 'approved' ? 'bg-emerald-500' : 'bg-muted'}`} title="Review Decision" />
                                                                    <div className={`h-1.5 rounded-full ${app.status === 'approved' ? 'bg-emerald-500' : 'bg-muted'}`} title="Officially Approved" />
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1 flex-wrap">
                                                                <span className="flex items-center gap-1">
                                                                    <Users className="h-3.5 w-3.5 text-primary/70" />
                                                                    {(app as any).active_members_count ?? app.members?.length ?? 0} active members
                                                                </span>
                                                                <span className="flex items-center gap-1">
                                                                    <Calendar className="h-3.5 w-3.5 text-primary/70" />
                                                                    {app.events?.length ?? 0} planned events
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="flex sm:flex-col gap-2 shrink-0">
                                                            <Button asChild size="sm" variant="default" className="text-xs">
                                                                <Link href={`/portal/applications/${app.id}`}>
                                                                    View Details
                                                                </Link>
                                                            </Button>
                                                            {['draft', 'revision_required'].includes(app.status) && (
                                                                <Can permission="submit applications">
                                                                    <Button asChild size="sm" variant="outline" className="text-xs">
                                                                        <Link href={`/portal/applications/${app.id}/edit`}>
                                                                            Edit & Resubmit
                                                                        </Link>
                                                                    </Button>
                                                                </Can>
                                                            )}
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Student Guidelines Checklist */}
                            <div className="space-y-4">
                                <Card className="border-border/60">
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                            <ShieldCheck className="h-4 w-4 text-blue-600" />
                                            Required University Guidelines
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Ensure your submission satisfies all 5 core rules before administrative review
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-3 text-xs">
                                        {masterRules.map((rule) => (
                                            <div key={rule.id} className="p-2.5 rounded-lg bg-muted/40 border border-border/40">
                                                <div className="flex items-center justify-between">
                                                    <span className="font-mono text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                                                        {rule.code}
                                                    </span>
                                                    <Badge variant="outline" className="text-[10px] h-4">
                                                        Mandatory
                                                    </Badge>
                                                </div>
                                                <div className="font-medium text-foreground mt-1">{rule.title}</div>
                                                <p className="text-muted-foreground text-[11px] mt-0.5">
                                                    {rule.description}
                                                </p>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </AppLayout>
    );
}
