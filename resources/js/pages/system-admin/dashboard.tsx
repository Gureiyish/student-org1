import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import type { User } from '@/types/auth';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    Activity,
    AlertTriangle,
    Calendar,
    CheckCircle2,
    Database,
    Download,
    FileText,
    FolderKanban,
    RefreshCw,
    ServerCog,
    Settings2,
    ShieldAlert,
    Terminal,
    Users2,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';

interface UserStats {
    total: number;
    students: number;
    admins: number;
    systemAdmins: number;
}

interface ApplicationStats {
    total: number;
    draft: number;
    submitted: number;
    underReview: number;
    approved: number;
    revisionRequired: number;
    rejected: number;
}

interface SystemSettingsData {
    accreditation_window_open: boolean;
    academic_year: string;
    allow_late_renewals: boolean;
    maintenance_mode: boolean;
}

interface StuckApplication {
    id: number;
    name: string;
    acronym: string | null;
    status: string;
    category: string;
    updated_at: string;
    user?: {
        name: string;
        email: string;
    };
}

interface SystemAdminDashboardProps {
    userStats: UserStats;
    applicationStats: ApplicationStats;
    recentUsers: User[];
    settings: SystemSettingsData;
    systemLogs?: string[];
    stuckApplications?: StuckApplication[];
}

const roleLabels: Record<string, { label: string; className: string }> = {
    system_admin: {
        label: 'System Admin',
        className: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    },
    admin: {
        label: 'Student Affairs',
        className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    },
    student: {
        label: 'Student',
        className: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    },
};

export default function SystemAdminDashboard({
    userStats,
    applicationStats,
    recentUsers = [],
    settings,
    systemLogs = [],
    stuckApplications = [],
}: SystemAdminDashboardProps) {
    const { auth } = usePage<{ auth: { user: User } }>().props;
    const [toggling, setToggling] = useState<number | null>(null);
    const [deleting, setDeleting] = useState<number | null>(null);
    const [showLogsModal, setShowLogsModal] = useState(false);
    const [overrideApp, setOverrideApp] = useState<StuckApplication | null>(null);

    // Settings form
    const settingsForm = useForm({
        accreditation_window_open: settings.accreditation_window_open,
        academic_year: settings.academic_year,
        allow_late_renewals: settings.allow_late_renewals,
        maintenance_mode: settings.maintenance_mode,
    });

    // Override application form
    const overrideForm = useForm({
        status: 'draft',
        reason: '',
    });

    function handleSettingsSubmit(e: React.FormEvent) {
        e.preventDefault();
        settingsForm.post('/system-admin/settings');
    }

    function handleToggleActive(userId: number) {
        setToggling(userId);
        router.post(
            `/system-admin/users/${userId}/toggle-active`,
            {},
            { onFinish: () => setToggling(null) }
        );
    }

    function handleDelete(userId: number, name: string) {
        if (!window.confirm(`Permanently delete user "${name}"? This cannot be undone.`)) return;
        setDeleting(userId);
        router.delete(`/system-admin/users/${userId}`, {
            onFinish: () => setDeleting(null),
        });
    }

    function handleOverrideSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!overrideApp) return;
        overrideForm.post(`/system-admin/applications/${overrideApp.id}/override`, {
            onSuccess: () => {
                setOverrideApp(null);
                overrideForm.reset();
            },
        });
    }

    const statCards = [
        {
            label: 'Total Platform Users',
            value: userStats.total,
            icon: Users2,
            color: 'text-slate-700 dark:text-slate-200',
            bg: 'bg-slate-100 dark:bg-slate-800',
        },
        {
            label: 'Student President',
            value: userStats.students,
            icon: Activity,
            color: 'text-emerald-700 dark:text-emerald-300',
            bg: 'bg-emerald-100 dark:bg-emerald-900/30',
        },
        {
            label: 'Admin User',
            value: userStats.admins,
            icon: ShieldAlert,
            color: 'text-blue-700 dark:text-blue-300',
            bg: 'bg-blue-100 dark:bg-blue-900/30',
        },
        {
            label: 'Super Admin',
            value: userStats.systemAdmins,
            icon: ServerCog,
            color: 'text-purple-700 dark:text-purple-300',
            bg: 'bg-purple-100 dark:bg-purple-900/30',
        },
    ];

    return (
        <AppLayout breadcrumbs={[{ title: 'System Administration', href: '/dashboard' }]}>
            <Head title="System Administration Dashboard" />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8">
                {/* Hero Banner — brand navy panel, matches admin & student dashboards */}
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
                                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[oklch(0.80_0.17_200)] bg-[oklch(0.80_0.17_200_/_0.15)] px-3 py-1 rounded-full border border-[oklch(0.80_0.17_200_/_0.30)]">
                                    <ServerCog className="h-3.5 w-3.5" />
                                    Platform-Wide Technical Access • System Administrator Console
                                </div>
                                <h1 className="text-3xl font-black tracking-tight text-white">
                                    System Administration &amp; Platform Control
                                </h1>
                                <p className="max-w-2xl text-sm text-white/75">
                                    Global parameter configuration, role provisioning, stuck application state override,
                                    and diagnostic log auditing. Signed in as <span className="font-semibold text-white">{auth?.user?.name}</span>.
                                </p>
                                <p className="text-[10px] italic tracking-widest text-[oklch(0.82_0.18_84)] uppercase">
                                    Where Legends Are Born
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                            <Link
                                href="/system-admin/users"
                                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-xs hover:opacity-90 transition-opacity"
                            >
                                <Users2 className="h-4 w-4" />
                                Manage Users
                            </Link>
                            <a
                                href="/system-admin/backup"
                                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur hover:bg-white/20 transition-colors"
                            >
                                <Download className="h-4 w-4" />
                                Backup Database
                            </a>
                            <Button
                                variant="outline"
                                onClick={() => setShowLogsModal(true)}
                                className="border-white/20 bg-white/10 text-white hover:bg-white/20 gap-2"
                            >
                                <Terminal className="h-4 w-4" />
                                View System Logs
                            </Button>
                        </div>
                    </div>
                </div>

                {/* System Configuration & Annual Window Controls */}
                <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                    <div className="flex items-center justify-between border-b border-border pb-4">
                        <div className="flex items-center gap-2.5">
                            <div className="rounded-lg bg-purple-100 dark:bg-purple-900/40 p-2 text-purple-700 dark:text-purple-300">
                                <Settings2 className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-foreground">Global System Configuration</h2>
                                <p className="text-xs text-muted-foreground">
                                    Manage university-wide accreditation and renewal windows and global system states.
                                </p>
                            </div>
                        </div>
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border ${settingsForm.data.accreditation_window_open ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800' : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800'}`}>
                            <span className={`h-2 w-2 rounded-full ${settingsForm.data.accreditation_window_open ? 'bg-emerald-600' : 'bg-red-600'}`} />
                            Window: {settingsForm.data.accreditation_window_open ? 'OPEN FOR SUBMISSIONS' : 'CLOSED'}
                        </span>
                    </div>

                    <form onSubmit={handleSettingsSubmit} className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-border bg-muted/20 p-4">
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">
                                Annual Accreditation Window
                            </label>
                            <p className="text-xs text-muted-foreground mb-3">
                                When closed, student proposals and renewals cannot be submitted.
                            </p>
                            <div className="flex items-center gap-3">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={settingsForm.data.accreditation_window_open ? 'default' : 'outline'}
                                    onClick={() => settingsForm.setData('accreditation_window_open', true)}
                                    className={`flex-1 text-xs font-semibold ${settingsForm.data.accreditation_window_open ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs' : 'text-slate-700 dark:text-slate-200 hover:text-foreground'}`}
                                >
                                    Open
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={!settingsForm.data.accreditation_window_open ? 'destructive' : 'outline'}
                                    onClick={() => settingsForm.setData('accreditation_window_open', false)}
                                    className={`flex-1 text-xs font-semibold ${!settingsForm.data.accreditation_window_open ? 'bg-rose-600 text-white hover:bg-rose-700 shadow-xs' : 'text-slate-700 dark:text-slate-200 hover:text-foreground'}`}
                                >
                                    Closed
                                </Button>
                            </div>
                        </div>

                        <div className="rounded-xl border border-border bg-muted/20 p-4">
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">
                                Active Academic Year
                            </label>
                            <p className="text-xs text-muted-foreground mb-2">
                                Standard chartering cycle identifier.
                            </p>
                            <Input
                                value={settingsForm.data.academic_year}
                                onChange={(e) => settingsForm.setData('academic_year', e.target.value)}
                                className="h-9 text-xs font-mono font-medium text-foreground bg-background/80 dark:bg-slate-900/60"
                                placeholder="e.g. 2026-2027"
                            />
                        </div>

                        <div className="rounded-xl border border-border bg-muted/20 p-4">
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">
                                Late Renewals Override
                            </label>
                            <p className="text-xs text-muted-foreground mb-3">
                                Permit established clubs to file renewal after deadline.
                            </p>
                            <div className="flex items-center gap-3">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={settingsForm.data.allow_late_renewals ? 'default' : 'outline'}
                                    onClick={() => settingsForm.setData('allow_late_renewals', true)}
                                    className={`flex-1 text-xs font-semibold ${settingsForm.data.allow_late_renewals ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-xs' : 'text-slate-700 dark:text-slate-200 hover:text-foreground'}`}
                                >
                                    Enabled
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={!settingsForm.data.allow_late_renewals ? 'secondary' : 'outline'}
                                    onClick={() => settingsForm.setData('allow_late_renewals', false)}
                                    className={`flex-1 text-xs font-semibold ${!settingsForm.data.allow_late_renewals ? 'bg-slate-700 text-white dark:bg-slate-700/80 shadow-xs' : 'text-slate-700 dark:text-slate-200 hover:text-foreground'}`}
                                >
                                    Disabled
                                </Button>
                            </div>
                        </div>

                        <div className="rounded-xl border border-border bg-muted/20 p-4 flex flex-col justify-between">
                            <div>
                                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-1">
                                    Apply Configuration
                                </label>
                                <p className="text-xs text-muted-foreground mb-3">
                                    Persists global parameters to platform database immediately.
                                </p>
                            </div>
                            <Button
                                type="submit"
                                disabled={settingsForm.processing}
                                className="w-full bg-purple-600 hover:bg-purple-700 text-white text-xs h-9"
                            >
                                {settingsForm.processing ? 'Saving Changes...' : 'Save Parameters'}
                            </Button>
                        </div>
                    </form>
                </div>

                {/* User Stats */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {statCards.map((card) => {
                        const Icon = card.icon;
                        return (
                            <div
                                key={card.label}
                                className="rounded-2xl border border-border bg-card p-5 shadow-none"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
                                        {card.label}
                                    </div>
                                    <div className={`rounded-lg p-2 ${card.bg}`}>
                                        <Icon className={`h-4 w-4 ${card.color}`} />
                                    </div>
                                </div>
                                <div className={`mt-4 text-4xl font-black ${card.color}`}>{card.value}</div>
                            </div>
                        );
                    })}
                </div>

                {/* Application Stats */}
                <div className="rounded-2xl border border-border bg-card shadow-none">
                    <div className="flex items-center justify-between border-b border-border p-4">
                        <div className="flex items-center gap-2 text-lg font-semibold text-foreground">
                            <FolderKanban className="h-5 w-5 text-muted-foreground" />
                            Application Pipeline Overview
                        </div>
                        <Link
                            href="/portal/applications"
                            className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline"
                        >
                            Open All Applications →
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-px bg-border sm:grid-cols-4 lg:grid-cols-7">
                        {[
                            { label: 'Total', value: applicationStats.total, className: 'text-foreground' },
                            { label: 'Draft', value: applicationStats.draft, className: 'text-muted-foreground' },
                            { label: 'Submitted', value: applicationStats.submitted, className: 'text-amber-600 dark:text-amber-400' },
                            { label: 'Under Review', value: applicationStats.underReview, className: 'text-sky-600 dark:text-sky-400' },
                            { label: 'Approved', value: applicationStats.approved, className: 'text-emerald-600 dark:text-emerald-400' },
                            { label: 'Revision Req.', value: applicationStats.revisionRequired, className: 'text-orange-600 dark:text-orange-400' },
                            { label: 'Rejected', value: applicationStats.rejected, className: 'text-red-600 dark:text-red-400' },
                        ].map((item) => (
                            <div key={item.label} className="bg-card p-4 text-center">
                                <div className={`text-3xl font-black ${item.className}`}>{item.value}</div>
                                <div className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    {item.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Troubleshooting & Maintenance: Stuck Application State Override */}
                <div className="rounded-2xl border border-border bg-card shadow-sm">
                    <div className="flex items-center justify-between border-b border-border p-4">
                        <div className="flex items-center gap-2">
                            <Wrench className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                            <div>
                                <h3 className="text-base font-bold text-foreground">Troubleshooting &amp; Application State Override</h3>
                                <p className="text-xs text-muted-foreground">
                                    As System Administrator, forcefully override stuck applications or bypass review bottlenecks.
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-left text-sm">
                            <thead className="bg-muted/40 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-3">Organization</th>
                                    <th className="px-5 py-3">Applicant</th>
                                    <th className="px-5 py-3">Current Status</th>
                                    <th className="px-5 py-3">Last Updated</th>
                                    <th className="px-5 py-3 text-right">Administrative Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {stuckApplications.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-5 py-8 text-center text-muted-foreground">
                                            No applications currently pending or in review.
                                        </td>
                                    </tr>
                                ) : (
                                    stuckApplications.map((app) => (
                                        <tr key={app.id} className="hover:bg-muted/20 transition-colors">
                                            <td className="px-5 py-3 font-semibold text-foreground">
                                                {app.name} {app.acronym && <span className="text-xs text-muted-foreground">({app.acronym})</span>}
                                            </td>
                                            <td className="px-5 py-3 text-xs text-muted-foreground">
                                                {app.user?.name ?? 'Unknown'} ({app.user?.email})
                                            </td>
                                            <td className="px-5 py-3">
                                                <Badge variant="outline" className="text-xs font-mono uppercase">
                                                    {app.status}
                                                </Badge>
                                            </td>
                                            <td className="px-5 py-3 text-xs text-muted-foreground font-mono">
                                                {new Date(app.updated_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-5 py-3 text-right">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => {
                                                        setOverrideApp(app);
                                                        overrideForm.setData('status', app.status);
                                                    }}
                                                    className="h-8 gap-1.5 text-xs text-amber-600 dark:text-amber-400 hover:text-amber-700"
                                                >
                                                    <Wrench className="h-3 w-3" />
                                                    Force Override State
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Users */}
                <div className="rounded-2xl border border-border bg-card shadow-sm">
                    <div className="flex items-center justify-between border-b border-border p-4">
                        <div className="flex items-center gap-2 text-lg font-semibold text-foreground">
                            <Users2 className="h-5 w-5 text-muted-foreground" />
                            Recent User Accounts
                        </div>
                        <Link
                            href="/system-admin/users"
                            className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline"
                        >
                            View all accounts →
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-left text-sm">
                            <thead className="bg-muted/40 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-3">Name</th>
                                    <th className="px-5 py-3">Email</th>
                                    <th className="px-5 py-3">Role</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {recentUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-5 py-6 text-center text-muted-foreground">
                                            No users found.
                                        </td>
                                    </tr>
                                ) : (
                                    recentUsers.map((u) => {
                                        const roleMeta = roleLabels[u.role] ?? roleLabels.student;
                                        const isActive = u.email_verified_at !== null;
                                        const isSelf = u.id === auth?.user?.id;
                                        return (
                                            <tr
                                                key={u.id}
                                                className="align-middle hover:bg-muted/30 transition-colors"
                                            >
                                                <td className="px-5 py-3 font-medium text-foreground">
                                                    {u.name}
                                                    {isSelf && (
                                                        <span className="ml-2 text-[10px] text-muted-foreground">(you)</span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{u.email}</td>
                                                <td className="px-5 py-3">
                                                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${roleMeta.className}`}>
                                                        {roleMeta.label}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3">
                                                    {isActive ? (
                                                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                                            <CheckCircle2 className="h-3.5 w-3.5" /> Active
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-500 dark:text-red-400">
                                                            <ShieldAlert className="h-3.5 w-3.5" /> Inactive
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3 text-right">
                                                    <div className="inline-flex items-center gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => handleToggleActive(u.id)}
                                                            disabled={isSelf || toggling === u.id}
                                                            className={`h-7 text-xs font-medium border-border/80 ${
                                                                isActive
                                                                    ? 'text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 hover:border-amber-500/30'
                                                                    : 'text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 hover:border-emerald-500/30'
                                                            } disabled:opacity-40 disabled:text-muted-foreground`}
                                                        >
                                                            {toggling === u.id
                                                                ? '...'
                                                                : isActive
                                                                    ? 'Deactivate'
                                                                    : 'Activate'}
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="destructive"
                                                            onClick={() => handleDelete(u.id, u.name)}
                                                            disabled={isSelf || deleting === u.id}
                                                            className="h-7 text-xs font-medium bg-red-600 hover:bg-red-700 text-white disabled:opacity-40 disabled:bg-slate-800 disabled:text-slate-500"
                                                        >
                                                            {deleting === u.id ? '...' : 'Delete'}
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Override Application Modal */}
            <Dialog open={overrideApp !== null} onOpenChange={(open) => !open && setOverrideApp(null)}>
                <DialogContent>
                    <form onSubmit={handleOverrideSubmit}>
                        <DialogHeader>
                            <DialogTitle>Administrative Status Override</DialogTitle>
                            <DialogDescription>
                                Force transition &quot;{overrideApp?.name}&quot; to any status. This technical action bypasses standard Student Affairs review queues and records an audit log.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4 py-4">
                            <div>
                                <Label htmlFor="override-status">Target Status</Label>
                                <select
                                    id="override-status"
                                    value={overrideForm.data.status}
                                    onChange={(e) => overrideForm.setData('status', e.target.value)}
                                    className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                                >
                                    <option value="draft">Draft (Returned to student for editing)</option>
                                    <option value="submitted">Submitted (In student affairs queue)</option>
                                    <option value="under_review">Under Review (Assigned to reviewer)</option>
                                    <option value="revision_required">Revision Required</option>
                                    <option value="approved">Approved (Official Charter Granted)</option>
                                    <option value="rejected">Rejected</option>
                                </select>
                            </div>

                            <div>
                                <Label htmlFor="override-reason">Audit &amp; Reason Note</Label>
                                <textarea
                                    id="override-reason"
                                    required
                                    rows={3}
                                    value={overrideForm.data.reason}
                                    onChange={(e) => overrideForm.setData('reason', e.target.value)}
                                    placeholder="Explain why this status is being administratively forced..."
                                    className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setOverrideApp(null)}>
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={overrideForm.processing}
                                className="bg-amber-600 hover:bg-amber-700 text-white"
                            >
                                {overrideForm.processing ? 'Applying Override...' : 'Apply Status Override'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* System Logs Modal */}
            <Dialog open={showLogsModal} onOpenChange={setShowLogsModal}>
                <DialogContent className="max-w-4xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Terminal className="h-5 w-5 text-purple-600" />
                            System Audit &amp; Application Error Logs
                        </DialogTitle>
                        <DialogDescription>
                            Recent diagnostic events from storage/logs/laravel.log.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="max-h-96 overflow-y-auto rounded-lg bg-slate-950 p-4 font-mono text-xs text-slate-200">
                        {systemLogs.length === 0 ? (
                            <div className="text-center text-slate-500 py-8">
                                No error reports or system log events recorded. System health is optimal.
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {systemLogs.map((log, idx) => (
                                    <div key={idx} className="border-b border-slate-900 pb-1 break-all">
                                        {log}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowLogsModal(false)}>
                            Close Logs
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
