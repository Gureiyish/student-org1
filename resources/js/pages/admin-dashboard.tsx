import { Can } from '@/components/can';
import { SlaBadge } from '@/components/portal/sla-badge';
import { StatusBadge } from '@/components/portal/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import type { ApplicationReview, MasterRule, OrganizationApplication, PortalDashboardStats } from '@/types/portal';
import { destroy } from '@/actions/App/Http/Controllers/OrganizationApplicationController';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    AlertCircle,
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Clock,
    Eye,
    FolderKanban,
    GraduationCap,
    ShieldCheck,
    Users,
} from 'lucide-react';

interface AdminDashboardProps {
    stats: PortalDashboardStats | any;
    reviewQueue?: OrganizationApplication[];
    recentReviews?: ApplicationReview[];
    masterRules: MasterRule[];
}

export default function AdminDashboard({
    stats,
    reviewQueue = [],
    recentReviews = [],
    masterRules = [],
}: AdminDashboardProps) {
    const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);
    const [deleting, setDeleting] = useState(false);

    function handleDelete(): void {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(destroy.url(deleteTarget.id), {
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    }

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin Dashboard', href: '/admin/dashboard' }]}>
            <Head title="Student Affairs Admin Dashboard" />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8">
                {/* Admin context bar */}
                <div className="rounded-2xl border border-border bg-card px-4 py-3 text-sm">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-3">
                            <img
                                src="/images/smart-org-logo.png"
                                alt="Official SMART ORG Logo"
                                className="h-9 w-auto shrink-0 object-contain drop-shadow-xs"
                            />
                            <div>
                                <div className="font-semibold text-foreground">Student Affairs Admin</div>
                                <div className="text-xs text-muted-foreground">Logged in as Dean Patricia Vance</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[var(--status-pending)]" /> Pending: 1
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[var(--status-revision)]" /> Revisions: 1
                            </span>
                        </div>
                    </div>
                </div>

                {/* Hero — brand navy panel with logo watermark */}
                <div className="relative overflow-hidden rounded-2xl border border-white/10 p-6 text-white shadow-sm brand-navy-panel brand-fade-in">
                    {/* Logo watermark */}
                    <div
                        className="pointer-events-none absolute right-0 top-0 h-full w-72 opacity-10"
                        style={{
                            backgroundImage: 'url(/images/smart-org-logo.png)',
                            backgroundSize: 'contain',
                            backgroundPosition: 'center right',
                            backgroundRepeat: 'no-repeat',
                        }}
                        aria-hidden="true"
                    />
                    <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                            <div className="relative shrink-0">
                                <div className="brand-glow-ring absolute -inset-2 rounded-2xl opacity-40" />
                                <div className="absolute -inset-1 rounded-2xl bg-[oklch(0.70_0.18_200_/_0.20)] blur-md" />
                                <img
                                    src="/images/smart-org-logo.png"
                                    alt="Official SMART ORG Logo"
                                    className="relative h-20 w-auto shrink-0 object-contain drop-shadow-lg"
                                />
                            </div>
                            <div className="space-y-2">
                                <div className="inline-flex items-center gap-2 text-sm font-medium text-[oklch(0.80_0.17_200)]">
                                    <span className="h-3 w-3 rounded-full bg-[oklch(0.82_0.18_84)]" />
                                    Student Affairs Office • Governance &amp; Adoption Console
                                </div>
                                <h1 className="text-3xl font-black tracking-tight text-white">Organization Chartering &amp; Compliance Review</h1>
                                <p className="max-w-3xl text-sm text-white/75">
                                    Evaluate student proposals against university recognition mandates (Rule POL-201.1 minimum members, POL-304.2 advisor endorsement, POL-402.1 non-discrimination policy, and constitutional bylaws).
                                </p>
                                <p className="text-[10px] italic tracking-widest text-[oklch(0.82_0.18_84)] uppercase">
                                    Where Legends Are Born
                                </p>
                            </div>
                        </div>

                        <Button asChild className="border border-white/20 bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm">
                            <Link href="/portal/rulebook">
                                <ShieldCheck className="mr-2 h-4 w-4" />
                                Master Rulebook (POL Codes)
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="border border-border bg-card shadow-none">
                        <CardContent className="p-5">
                            <div className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">Total Applications</div>
                            <div className="mt-4 text-4xl font-black text-foreground">{stats.totalApplications ?? 0}</div>
                        </CardContent>
                    </Card>

                    <Card className="border border-border bg-card shadow-none">
                        <CardContent className="p-5">
                            <div className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">Pending Review (5d SLA)</div>
                            <div className="mt-4 text-4xl font-black text-foreground">{stats.pendingReviewCount ?? 0}</div>
                        </CardContent>
                    </Card>

                    <Card className="border border-border bg-card shadow-none">
                        <CardContent className="p-5">
                            <div className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">Revisions Required</div>
                            <div className="mt-4 text-4xl font-black text-orange-600 dark:text-orange-400">{stats.revisionRequiredCount ?? 0}</div>
                        </CardContent>
                    </Card>

                    <Card className="border border-border bg-card shadow-none">
                        <CardContent className="p-5">
                            <div className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">Approved Charters</div>
                            <div className="mt-4 text-4xl font-black text-emerald-600 dark:text-emerald-400">{stats.approvedCount ?? 0}</div>
                        </CardContent>
                    </Card>
                </div>

                <div className="rounded-2xl border border-sky-200 dark:border-sky-900/50 bg-sky-50/70 dark:bg-sky-950/30 px-4 py-3 text-sm text-foreground">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-sky-400 bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400">
                                <Clock className="h-3 w-3" />
                            </span>
                            Administrative SLA Standard (Rule POL-108.5): Student Affairs must review and provide actionable determinations within 5 business days of submission.
                        </div>
                        <div className="text-muted-foreground">Active Adjudicator: Dean Patricia Vance</div>
                    </div>
                </div>

                <Can any={['review applications', 'approve applications']}>
                    <div className="rounded-2xl border border-border bg-card shadow-sm">
                    <div className="flex flex-col gap-3 border-b border-border p-4 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-2 text-lg font-semibold text-foreground">
                            Application Adjudication Queue
                            <span className="text-sm text-muted-foreground">{reviewQueue.length} shown</span>
                        </div>

                        <div className="relative w-full max-w-xs">
                            <span className="absolute inset-y-0 left-3 flex items-center text-muted-foreground">⌕</span>
                            <input
                                readOnly
                                value=""
                                placeholder="Search org, applicant, or category..."
                                className="w-full rounded-xl border border-border bg-muted/40 py-2.5 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full text-left">
                            <thead className="bg-muted/40 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-4">Organization Name</th>
                                    <th className="px-4 py-4">Proposal Type</th>
                                    <th className="px-4 py-4">Primary Applicant</th>
                                    <th className="px-4 py-4">Roster &amp; Sponsor Audit</th>
                                    <th className="px-4 py-4">SLA Clock</th>
                                    <th className="px-4 py-4">Status</th>
                                    <th className="px-4 py-4">Adjudication</th>
                                    <th className="px-4 py-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                {(reviewQueue.length ? reviewQueue : [
                                    {
                                        id: 1,
                                        name: 'Robotics & Autonomous Systems Club',
                                        acronym: 'RASC',
                                        type: 'new',
                                        category: 'Academic & Professional',
                                        user: { name: 'Jordan Lee', student_id: 'STU-994821' },
                                        members: [{ id: 1 }],
                                        faculty_advisor_name: 'Dr. Marcus Vance',
                                        status: 'under_review',
                                        review_deadline_at: null,
                                    },
                                    {
                                        id: 2,
                                        name: 'Campus Horticultural & Urban Ecology Guild',
                                        acronym: 'CHUEG',
                                        type: 'new',
                                        category: 'Special Interest & Technology',
                                        user: { name: 'Jordan Lee', student_id: 'STU-994821' },
                                        members: [{ id: 1 }, { id: 2 }, { id: 3 }],
                                        faculty_advisor_name: 'Prof. Eleanor Thorne',
                                        status: 'revision_required',
                                        review_deadline_at: null,
                                    },
                                    {
                                        id: 3,
                                        name: 'Undergraduate Biomedical Ethics Society',
                                        acronym: 'UBES',
                                        type: 'renewal',
                                        category: 'Academic & Professional',
                                        user: { name: 'Aaliyah Robinson', student_id: 'STU-991204' },
                                        members: [{ id: 1 }, { id: 2 }],
                                        faculty_advisor_name: 'Dr. Gregory House',
                                        status: 'approved',
                                        review_deadline_at: null,
                                    },
                                ]).map((app: any) => {
                                    const status = app.status || 'under_review';
                                    const statusClass =
                                        status === 'approved'
                                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                                            : status === 'revision_required'
                                                ? 'bg-yellow-100 dark:bg-yellow-950/60 text-yellow-700 dark:text-yellow-400'
                                                : 'bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400';

                                    return (
                                        <tr key={app.id} className="align-middle hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-3">
                                                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                                                        {app.acronym || app.name.slice(0, 4).toUpperCase()}
                                                    </span>
                                                    <div>
                                                        <Link
                                                            href={`/portal/applications/${app.id}`}
                                                            className="font-semibold text-slate-900 dark:text-slate-100 hover:text-violet-700 dark:hover:text-violet-400 hover:underline"
                                                        >
                                                            {app.name}
                                                        </Link>
                                                        <div className="text-xs text-muted-foreground">{app.category || 'Academic & Professional'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 text-sm text-foreground">
                                                {app.type === 'renewal' ? 'Annual Renewal' : 'New Charter'}
                                            </td>
                                            <td className="px-4 py-4 text-sm text-foreground">
                                                <div className="font-medium text-foreground">{app.user?.name || 'Jordan Lee'}</div>
                                                <div className="text-xs text-muted-foreground">{app.user?.student_id || 'STU-994821'}</div>
                                            </td>
                                            <td className="px-4 py-4 text-sm text-foreground">
                                                <div className="flex items-center gap-2">
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-200">
                                                        <Users className="h-3.5 w-3.5" />
                                                        {app.members?.length ?? 11} members
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                                        Advisor OK
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 text-sm text-foreground">
                                                {status === 'approved' ? (
                                                    <span className="inline-flex rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">Completed</span>
                                                ) : (
                                                    <span className="inline-flex rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">5 days remaining</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-4">
                                                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}>
                                                    {status === 'revision_required' ? 'Revision Needed' : status === 'approved' ? 'Approved' : 'Under Review'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4">
                                                <Can any={['review applications', 'approve applications']}>
                                                    <Button asChild size="sm" className="bg-primary hover:opacity-90 text-primary-foreground shadow-xs transition-opacity">
                                                        <Link href={`/portal/applications/${app.id}`}>
                                                            <FolderKanban className="mr-2 h-4 w-4" />
                                                            Adjudicate
                                                        </Link>
                                                    </Button>
                                                </Can>
                                            </td>
                                            <td className="px-4 py-4">
                                                <Can permission="delete organizations">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-700 dark:hover:text-red-300"
                                                        onClick={() => setDeleteTarget({ id: app.id, name: app.name })}
                                                    >
                                                        Delete
                                                    </Button>
                                                </Can>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </Can>
        </div>

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-red-600 dark:text-red-400">Delete Organization Application</DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-muted-foreground">
                        Are you sure you want to permanently delete{' '}
                        <span className="font-semibold text-foreground">{deleteTarget?.name}</span>?
                        This will also remove all associated members, events, and review records. This action cannot be undone.
                    </p>
                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>
                            Cancel
                        </Button>
                        <Button
                            className="bg-red-600 hover:bg-red-700 text-white"
                            onClick={handleDelete}
                            disabled={deleting}
                        >
                            {deleting ? 'Deleting...' : 'Yes, Delete Permanently'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
