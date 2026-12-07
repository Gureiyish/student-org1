import { Can } from '@/components/can';
import { SlaBadge } from '@/components/portal/sla-badge';
import { StatusBadge } from '@/components/portal/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import type { User } from '@/types/auth';
import type { MasterRule, OrganizationApplication, PortalDashboardStats } from '@/types/portal';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import {
    AlertTriangle,
    Calendar,
    CheckCircle2,
    Clock,
    FileCheck2,
    FolderKanban,
    GraduationCap,
    Lock,
    PlusCircle,
    RotateCcw,
    ShieldAlert,
    ShieldCheck,
    Users,
} from 'lucide-react';

interface StudentDashboardProps {
    stats: PortalDashboardStats | any;
    myApplications?: OrganizationApplication[];
    revisionsNeeded?: OrganizationApplication[];
    masterRules: MasterRule[];
    isPending?: boolean;
    isStudentPresident?: boolean;
}

export default function StudentDashboard({
    stats,
    myApplications = [],
    revisionsNeeded = [],
    masterRules = [],
    isPending = false,
}: StudentDashboardProps) {
    const { auth } = usePage<{ auth: { user: User } }>().props;
    const pendingStatus = Boolean(isPending || auth?.user?.is_pending);
    const [guidelinesOpen, setGuidelinesOpen] = useState(false);

    return (
        <AppLayout breadcrumbs={[{ title: 'Student Dashboard', href: '/student/dashboard' }]}>
            <Head title="Student Leader Dashboard" />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8">
                {/* Pending Account Notice & Feedback */}
                {pendingStatus && (
                    <div className="relative overflow-hidden rounded-2xl border-2 border-amber-500/50 bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-orange-500/15 p-6 shadow-md transition-all">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className="rounded-xl bg-amber-500/20 p-3 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
                                    <Clock className="h-7 w-7 animate-pulse" />
                                </div>
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h2 className="text-lg font-bold text-foreground">
                                            Account Status: Pending Super Admin Approval
                                        </h2>
                                        <Badge variant="outline" className="border-amber-500/60 bg-amber-500/20 text-amber-800 dark:text-amber-300 font-semibold text-xs">
                                            Role Not Assigned Yet
                                        </Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground max-w-2xl">
                                        Your registration has been saved, but your account is currently <strong>Pending</strong>. A <strong>Super Administrator</strong> must assign your official role (e.g. <strong>Student President</strong>) before you can submit applications or access organization tools.
                                    </p>
                                    <div className="flex items-center gap-2 pt-1">
                                        <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                                        <span className="text-xs text-amber-800 dark:text-amber-300 font-medium">
                                            Dashboard features, application drafting, and proposals are temporarily locked until your role is set by the Super Admin.
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="shrink-0 self-end sm:self-center">
                                <Badge variant="secondary" className="px-3 py-1.5 text-xs font-semibold bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200 border border-amber-300/60 shadow-xs">
                                    Awaiting Super Admin Activation
                                </Badge>
                            </div>
                        </div>
                    </div>
                )}

                {/* Hero — brand navy panel with logo watermark */}
                <div
                    className="relative overflow-hidden rounded-2xl border border-white/10 p-6 md:p-8 brand-navy-panel brand-fade-in"
                >
                    {/* Subtle logo watermark */}
                    <div
                        className="pointer-events-none absolute right-0 top-0 h-full w-64 opacity-10"
                        style={{
                            backgroundImage: 'url(/images/smart-org-logo.png)',
                            backgroundSize: 'contain',
                            backgroundPosition: 'center right',
                            backgroundRepeat: 'no-repeat',
                        }}
                        aria-hidden="true"
                    />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                            <div className="relative shrink-0">
                                <div className="brand-glow-ring absolute -inset-2 rounded-2xl opacity-40" />
                                <div className="absolute -inset-1 rounded-2xl bg-[oklch(0.70_0.18_200_/_0.20)] blur-md" />
                                <img
                                    src="/images/smart-org-logo.png"
                                    alt="Official SMART ORG Logo"
                                    className="relative h-18 w-auto shrink-0 object-contain drop-shadow-md"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
                                    Student Organization Portal
                                </h1>
                                <p className="text-sm text-white/70 max-w-2xl">
                                    Draft, prepare, and submit your student organization proposals or annual renewals for Student Affairs Office review.
                                </p>
                                <p className="text-[10px] italic tracking-widest text-[oklch(0.82_0.18_84)] uppercase">
                                    Where Legends Are Born
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            {pendingStatus ? (
                                <Button disabled size="default" className="opacity-60 cursor-not-allowed bg-white/10 text-white/70 border border-white/20">
                                    <Lock className="mr-2 h-4 w-4" />
                                    Proposal Creation Locked (Pending)
                                </Button>
                            ) : (
                                <Can permission="submit applications">
                                    <Button asChild size="default" className="bg-primary hover:opacity-90 text-primary-foreground shadow-xs transition-opacity">
                                        <Link href="/portal/applications/create">
                                            <PlusCircle className="mr-2 h-4 w-4" />
                                            Start New Proposal
                                        </Link>
                                    </Button>
                                </Can>
                            )}
                        </div>
                    </div>
                </div>

                <div className={`space-y-6 ${pendingStatus ? 'opacity-60 pointer-events-none select-none relative filter grayscale-[20%]' : ''}`}>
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

                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="space-y-4">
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

                    <div className="space-y-4">
                        <Card className="border-border/60">
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                        <ShieldCheck className="h-4 w-4 text-blue-600" />
                                        Required University Guidelines
                                    </CardTitle>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="text-xs h-7 px-2.5"
                                        onClick={() => setGuidelinesOpen(true)}
                                    >
                                        View
                                    </Button>
                                </div>
                                <CardDescription className="text-xs mt-1">
                                    Ensure your submission satisfies all 5 core rules before administrative review
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 text-xs">
                                {masterRules.slice(0, 3).map((rule) => (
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
                                {masterRules.length > 3 && (
                                    <button
                                        onClick={() => setGuidelinesOpen(true)}
                                        className="w-full text-center text-[11px] text-blue-600 hover:underline pt-1"
                                    >
                                        +{masterRules.length - 3} more guidelines — View all
                                    </button>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
                </div>

                {/* Required University Guidelines Modal */}
                <Dialog open={guidelinesOpen} onOpenChange={setGuidelinesOpen}>
                    <DialogContent className="max-w-xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <ShieldCheck className="h-5 w-5 text-blue-600" />
                                Required University Guidelines
                            </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-3 mt-2">
                            {masterRules.map((rule) => (
                                <div key={rule.id} className="p-3.5 rounded-lg bg-muted/40 border border-border/40">
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                                            {rule.code}
                                        </span>
                                        <Badge variant="outline" className="text-[10px] h-4">
                                            Mandatory
                                        </Badge>
                                    </div>
                                    <div className="font-semibold text-sm text-foreground mt-1">{rule.title}</div>
                                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                                        {rule.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
