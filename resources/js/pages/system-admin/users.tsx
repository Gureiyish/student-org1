import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    Check,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock,
    Layers,
    PlusCircle,
    RotateCcw,
    Search,
    ServerCog,
    ShieldAlert,
    ShieldCheck,
    Sparkles,
    Trash2,
    UserCheck,
    UserCog,
    UserX,
    Users2,
} from 'lucide-react';
import React, { useState } from 'react';

/* ─── Types ─────────────────────────────────────────────── */

interface PermissionOption { id: number; name: string }
interface RoleOption { id: number; name: string; permissions?: PermissionOption[] }

interface PaginatedUsers {
    data: User[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: Array<{ url: string | null; label: string; active: boolean }>;
}

interface UsersPageProps {
    users: PaginatedUsers;
    allRoles: RoleOption[];
    filters: { role?: string; search?: string };
}

/* ─── Permission categories (same as user-assignments page) ─ */

interface PermissionCategory {
    title: string;
    description: string;
    permissions: Array<{ name: string; label: string; description: string }>;
}

const PERMISSION_CATEGORIES: PermissionCategory[] = [
    {
        title: 'Accreditation & Applications',
        description: 'Submission, compliance evaluation, and official charter approval workflow.',
        permissions: [
            { name: 'submit applications', label: 'Submit Applications', description: 'Draft, complete, and submit new or renewal charter proposals.' },
            { name: 'view applications', label: 'View Applications', description: 'Inspect charter proposals, rosters, constitutions, and review logs.' },
            { name: 'review applications', label: 'Review Applications', description: 'Start formal review, assess SLA deadlines, and check compliance rules.' },
            { name: 'approve applications', label: 'Approve Applications', description: 'Grant official recognized student organization charter status.' },
            { name: 'reject applications', label: 'Reject Applications', description: 'Reject proposals that fail mandatory compliance standards.' },
            { name: 'override applications', label: 'Override Applications', description: 'Emergency administrative state transition bypass.' },
        ],
    },
    {
        title: 'Organization Management',
        description: 'Organizational profiles, leadership directories, and charter maintenance.',
        permissions: [
            { name: 'view organizations', label: 'View Organizations', description: 'Access organization directory and active charter data.' },
            { name: 'create organizations', label: 'Create Organizations', description: 'Register new student groups within the university index.' },
            { name: 'edit organizations', label: 'Edit Organizations', description: 'Update mission statement, officers, bylaws, and profile data.' },
            { name: 'delete organizations', label: 'Delete Organizations', description: 'Deregister or dissolve recognized student organizations.' },
        ],
    },
    {
        title: 'Events & Activities',
        description: 'Campus programming, workshops, budget approval, and activity tracking.',
        permissions: [
            { name: 'view events', label: 'View Events', description: 'Browse upcoming student organization activities and venues.' },
            { name: 'create events', label: 'Create Events', description: 'Schedule new campus events, workshops, or competitions.' },
            { name: 'edit events', label: 'Edit Events', description: 'Modify dates, budgets, descriptions, or logistical details.' },
            { name: 'delete events', label: 'Delete Events', description: 'Cancel scheduled events and nullify event proposals.' },
        ],
    },
    {
        title: 'Access Control & Platform Governance',
        description: 'User provisioning, role assignments, system rulebook, and database snapshots.',
        permissions: [
            { name: 'view users', label: 'View Users', description: 'Inspect registered student, reviewer, and admin accounts.' },
            { name: 'manage users', label: 'Manage Users', description: 'Activate, deactivate, or delete platform user accounts.' },
            { name: 'manage user roles', label: 'Manage User Roles', description: 'Assign organizational roles and grant permission matrices.' },
            { name: 'view roles', label: 'View Roles', description: 'Inspect organizational positions and capability definitions.' },
            { name: 'manage roles', label: 'Manage Roles', description: 'Create, update, or remove customized role definitions.' },
            { name: 'manage settings', label: 'Manage Settings', description: 'Configure academic years, late deadlines, and system maintenance.' },
        ],
    },
];

const ROLE_PRESET_MAP: Record<string, string[]> = {
    'Student Affairs Admin': [
        'view organizations', 'approve organizations', 'edit organizations',
        'view users', 'view applications', 'review applications',
        'approve applications', 'reject applications', 'view events', 'view roles',
    ],
    'Organization President': [
        'submit applications', 'view applications', 'view organizations',
        'create organizations', 'edit organizations', 'view events',
        'create events', 'edit events', 'delete events', 'view users', 'manage user roles',
    ],
};

/* ─── Role / status display helpers ─────────────────────── */

const roleLabels: Record<string, { label: string; className: string }> = {
    system_admin: {
        label: 'Super Admin',
        className: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    },
    admin: {
        label: 'Student Affairs Admin',
        className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    },
    student: {
        label: 'Organization President',
        className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    },
};

const roleOptions = [
    { value: 'all', label: 'All Roles' },
    { value: 'student', label: 'Organization President' },
    { value: 'admin', label: 'Student Affairs Admin' },
    { value: 'system_admin', label: 'Super Admin' },
];

/* ─── Component ──────────────────────────────────────────── */

export default function SystemAdminUsers({ users, allRoles, filters }: UsersPageProps) {
    const { auth } = usePage<{ auth: { user: User } }>().props;
    const [search, setSearch] = useState(filters.search ?? '');
    const [roleFilter, setRoleFilter] = useState(filters.role ?? 'all');
    const [toggling, setToggling] = useState<number | null>(null);
    const [deleting, setDeleting] = useState<number | null>(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    // Role / permission modal state
    const [targetUser, setTargetUser] = useState<User | null>(null);
    const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    const createForm = useForm({ name: '', email: '', password: '', role: 'student' });

    /* ── Filters ── */
    function applyFilters(newFilters: Record<string, string>) {
        router.get('/system-admin/users', newFilters, { preserveState: true, replace: true });
    }
    function handleSearch(e: React.FormEvent) {
        e.preventDefault();
        applyFilters({ role: roleFilter !== 'all' ? roleFilter : '', search });
    }
    function handleRoleFilter(value: string) {
        setRoleFilter(value);
        applyFilters({ role: value !== 'all' ? value : '', search });
    }

    /* ── User actions ── */
    function handleToggleActive(userId: number) {
        setToggling(userId);
        router.post(`/system-admin/users/${userId}/toggle-active`, {}, { onFinish: () => setToggling(null) });
    }
    function handleDelete(userId: number, name: string) {
        if (!window.confirm(`Permanently delete "${name}"? This cannot be undone.`)) return;
        setDeleting(userId);
        router.delete(`/system-admin/users/${userId}`, { onFinish: () => setDeleting(null) });
    }
    function handleCreateSubmit(e: React.FormEvent) {
        e.preventDefault();
        createForm.post('/system-admin/users', {
            onSuccess: () => { setIsCreateOpen(false); createForm.reset(); },
        });
    }

    /* ── Role / permission modal ── */
    function openRoleEditor(user: User) {
        setTargetUser(user);
        const roles = (user.roles ?? []).map((r: RoleOption) => r.name);
        setSelectedRoles(roles);

        // 1. Prefer user's active/custom permissions if explicitly saved
        const customActive = (user as any).active_permissions as string[] | undefined;
        if (customActive && Array.isArray(customActive) && customActive.length > 0) {
            setSelectedPermissions(customActive);
            return;
        }

        if ((user as any).has_custom_permissions && (user as any).permissions) {
            setSelectedPermissions(((user as any).permissions as PermissionOption[]).map((p) => p.name));
            return;
        }

        // 2. Otherwise auto-populate from assigned roles
        const perms = new Set<string>();
        roles.forEach((rName: string) => {
            const found = allRoles.find((r) => r.name === rName);
            if (found?.permissions?.length) {
                found.permissions.forEach((p) => perms.add(p.name));
            } else if (ROLE_PRESET_MAP[rName]) {
                ROLE_PRESET_MAP[rName].forEach((p) => perms.add(p));
            }
        });
        setSelectedPermissions(Array.from(perms));
    }

    function toggleRole(roleName: string) {
        const isCurrentlySelected = selectedRoles.includes(roleName);
        const nextRoles = isCurrentlySelected
            ? selectedRoles.filter((r) => r !== roleName)
            : [...selectedRoles, roleName];
        setSelectedRoles(nextRoles);

        if (nextRoles.length === 0) {
            setSelectedPermissions([]);
            return;
        }

        // Auto-check designated permissions when a role is selected
        if (!isCurrentlySelected) {
            const combinedPerms = new Set(selectedPermissions);
            const found = allRoles.find((r) => r.name === roleName);
            if (found?.permissions?.length) {
                found.permissions.forEach((p) => combinedPerms.add(p.name));
            } else if (ROLE_PRESET_MAP[roleName]) {
                ROLE_PRESET_MAP[roleName].forEach((p) => combinedPerms.add(p));
            }
            setSelectedPermissions(Array.from(combinedPerms));
        }
    }

    function resetToRoleDefaults() {
        const perms = new Set<string>();
        selectedRoles.forEach((rName) => {
            const found = allRoles.find((r) => r.name === rName);
            if (found?.permissions?.length) {
                found.permissions.forEach((p) => perms.add(p.name));
            } else if (ROLE_PRESET_MAP[rName]) {
                ROLE_PRESET_MAP[rName].forEach((p) => perms.add(p));
            }
        });
        setSelectedPermissions(Array.from(perms));
    }

    function togglePermission(permName: string) {
        setSelectedPermissions((prev) =>
            prev.includes(permName) ? prev.filter((p) => p !== permName) : [...prev, permName]
        );
    }

    function handleSaveRoles() {
        if (!targetUser) return;
        setIsSaving(true);
        router.post(
            `/system-admin/roles/users/${targetUser.id}/assign`,
            { roles: selectedRoles, permissions: selectedPermissions },
            {
                preserveScroll: true,
                onSuccess: () => setTargetUser(null),
                onFinish: () => setIsSaving(false),
            }
        );
    }

    const isSelf = targetUser?.id === auth.user.id;

    /* ─────────────────────────────────────────────────────── */

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'System Administration', href: '/system-admin/dashboard' },
                { title: 'User Management', href: '/system-admin/users' },
            ]}
        >
            <Head title="User Management — System Administration" />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8">
                {/* Page Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-4">
                        <img
                            src="/images/smart-org-logo.png"
                            alt="Official SMART ORG Logo"
                            className="h-14 w-auto shrink-0 object-contain drop-shadow-md"
                        />
                        <div>
                            <div className="flex items-center gap-2 text-sm text-purple-700 dark:text-purple-400 font-semibold">
                                <ServerCog className="h-4 w-4" />
                                System Administration Console
                            </div>
                            <h1 className="mt-1 text-2xl font-black text-foreground">User Management</h1>
                            <p className="text-sm text-muted-foreground">
                                {users.total} total platform accounts. Manage lifecycle, roles, permissions, and access.
                            </p>
                        </div>
                    </div>
                    <Button
                        onClick={() => setIsCreateOpen(true)}
                        className="bg-purple-600 hover:bg-purple-700 text-white gap-2 shadow-xs"
                    >
                        <PlusCircle className="h-4 w-4" />
                        Provision New User
                    </Button>
                </div>

                {/* Filters */}
                <div className="rounded-2xl border border-border bg-card p-4 shadow-none">
                    <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                        <div className="flex-1">
                            <label className="mb-1.5 block text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                                Search Accounts
                            </label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    id="user-search"
                                    type="text"
                                    placeholder="Search by full name or email address…"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full rounded-xl border border-border bg-muted/40 py-2.5 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                                />
                            </div>
                        </div>
                        <div className="sm:w-56">
                            <label className="mb-1.5 block text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                                Role Filter
                            </label>
                            <select
                                id="role-filter"
                                value={roleFilter}
                                onChange={(e) => handleRoleFilter(e.target.value)}
                                className="w-full rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                            >
                                {roleOptions.map((opt) => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>
                        <Button type="submit" variant="secondary" className="h-10">
                            Apply Filter
                        </Button>
                    </form>
                </div>

                {/* Users Table */}
                <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-left text-sm">
                            <thead className="bg-muted/40 text-xs font-semibold uppercase tracking-wide text-muted-foreground border-b border-border">
                                <tr>
                                    <th className="px-5 py-3.5">User Identity</th>
                                    <th className="px-5 py-3.5">Email Address</th>
                                    <th className="px-5 py-3.5">Role Tier</th>
                                    <th className="px-5 py-3.5">Assigned Org Roles</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {users.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-5 py-12 text-center text-muted-foreground">
                                            <Users2 className="h-8 w-8 mx-auto mb-2 opacity-40" />
                                            No user accounts matched the search criteria.
                                        </td>
                                    </tr>
                                ) : (
                                    users.data.map((u) => {
                                        const roleMeta = roleLabels[u.role] ?? roleLabels.student;
                                        const isActive = u.email_verified_at !== null;
                                        const isSelfRow = u.id === auth?.user?.id;
                                        const orgRoles: RoleOption[] = (u as any).roles ?? [];

                                        return (
                                            <tr key={u.id} className="align-middle hover:bg-muted/20 transition-colors">
                                                <td className="px-5 py-3.5">
                                                    <div className="font-semibold text-foreground flex items-center gap-2">
                                                        {u.name}
                                                        {isSelfRow && (
                                                            <span className="rounded bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 px-1.5 py-0.5 text-[10px] font-bold">
                                                                Current Session
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground">{u.email}</td>
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${roleMeta.className}`}>
                                                            {roleMeta.label}
                                                        </span>
                                                        {u.is_pending && (
                                                            <Badge variant="outline" className="border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-semibold gap-1">
                                                                <Clock className="h-2.5 w-2.5 animate-pulse" /> Pending Approval
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <div className="flex flex-wrap gap-1">
                                                        {orgRoles.length > 0 ? (
                                                            orgRoles.map((r) => (
                                                                <Badge
                                                                    key={r.id}
                                                                    variant="outline"
                                                                    className={`text-xs font-semibold ${
                                                                        r.name === 'Admin' || r.name === 'Student Affairs Admin'
                                                                            ? 'border-blue-500/50 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                                                                            : r.name === 'Student President' || r.name === 'Organization President'
                                                                            ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                                                            : 'border-border/70 bg-muted/40'
                                                                    }`}
                                                                >
                                                                    {r.name}
                                                                </Badge>
                                                            ))
                                                        ) : (
                                                            <span className="text-xs text-muted-foreground italic">None assigned</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    {isActive ? (
                                                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                                            <CheckCircle2 className="h-3.5 w-3.5" /> Active
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-500 dark:text-red-400">
                                                            <ShieldAlert className="h-3.5 w-3.5" /> Deactivated
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => openRoleEditor(u)}
                                                            className="h-8 gap-1 text-xs text-purple-700 hover:text-purple-800 hover:bg-purple-50 dark:text-purple-300 dark:hover:bg-purple-950/40"
                                                        >
                                                            <UserCog className="h-3 w-3" />
                                                            Manage Roles
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => handleToggleActive(u.id)}
                                                            disabled={isSelfRow || toggling === u.id}
                                                            className={`h-8 gap-1 text-xs ${isActive ? 'text-amber-600 hover:text-amber-700' : 'text-emerald-600 hover:text-emerald-700'}`}
                                                        >
                                                            {isActive ? (
                                                                <><UserX className="h-3 w-3" /> Deactivate</>
                                                            ) : (
                                                                <><UserCheck className="h-3 w-3" /> Activate</>
                                                            )}
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="destructive"
                                                            onClick={() => handleDelete(u.id, u.name)}
                                                            disabled={isSelfRow || deleting === u.id}
                                                            className="h-8 gap-1 text-xs"
                                                        >
                                                            <Trash2 className="h-3 w-3" /> Delete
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

                    {/* Pagination */}
                    {users.last_page > 1 && (
                        <div className="flex items-center justify-between border-t border-border px-5 py-3 bg-muted/20">
                            <span className="text-xs text-muted-foreground">
                                Showing {users.from}–{users.to} of {users.total} accounts
                            </span>
                            <div className="flex items-center gap-1.5">
                                {users.links.map((link, idx) => {
                                    if (link.label.includes('Previous')) {
                                        return (
                                            <Button key={idx} variant="outline" size="sm" disabled={!link.url}
                                                onClick={() => link.url && router.get(link.url)} className="h-8 px-2">
                                                <ChevronLeft className="h-3.5 w-3.5" />
                                            </Button>
                                        );
                                    }
                                    if (link.label.includes('Next')) {
                                        return (
                                            <Button key={idx} variant="outline" size="sm" disabled={!link.url}
                                                onClick={() => link.url && router.get(link.url)} className="h-8 px-2">
                                                <ChevronRight className="h-3.5 w-3.5" />
                                            </Button>
                                        );
                                    }
                                    return (
                                        <Button key={idx} variant={link.active ? 'default' : 'outline'} size="sm"
                                            disabled={!link.url} onClick={() => link.url && router.get(link.url)}
                                            className={`h-8 w-8 p-0 text-xs ${link.active ? 'bg-purple-600 text-white' : ''}`}>
                                            {link.label}
                                        </Button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Manage Roles & Permissions Modal ─────────────────── */}
            <Dialog open={!!targetUser} onOpenChange={(open) => !open && setTargetUser(null)}>
                <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
                    {/* Header */}
                    <div className="p-6 pb-4 border-b border-border/60 bg-muted/20">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-xl font-bold">
                                <div className="p-2 rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                                    <UserCog className="h-5 w-5" />
                                </div>
                                <div>
                                    <span>Manage Roles &amp; Capabilities</span>
                                    <div className="text-xs font-normal text-muted-foreground mt-0.5">
                                        Target: <strong className="text-foreground">{targetUser?.name}</strong> ({targetUser?.email})
                                    </div>
                                </div>
                            </DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground mt-2">
                                Assign organizational positions to auto-populate the designated permissions matrix, or check specific capabilities directly.
                            </DialogDescription>
                        </DialogHeader>

                        {isSelf && (
                            <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                                <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                                <div>
                                    <strong>Current Session Protection:</strong> You are modifying your own account. Changes apply immediately after save.
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Scrollable body */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        {/* 1. Roles */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <div>
                                    <Label className="text-sm font-bold text-foreground flex items-center gap-2">
                                        <Layers className="h-4 w-4 text-purple-600" />
                                        <span>1. Organizational Roles</span>
                                        <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
                                            {selectedRoles.length} Selected
                                        </span>
                                    </Label>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Selecting a role will auto-check its designated permissions below.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => { setSelectedRoles([]); setSelectedPermissions([]); }}
                                    className="text-[11px] text-muted-foreground hover:text-foreground font-medium hover:underline flex items-center gap-1"
                                >
                                    <RotateCcw className="h-3 w-3" /> Reset
                                </button>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
                                {allRoles.map((role) => {
                                    const checked = selectedRoles.includes(role.name);
                                    return (
                                        <label
                                            key={role.id}
                                            htmlFor={`assign-role-${role.id}`}
                                            className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all text-xs ${
                                                checked
                                                    ? 'bg-purple-500/10 border-purple-500/40 text-purple-950 dark:text-purple-200 shadow-xs'
                                                    : 'border-border/60 hover:bg-muted/40 text-foreground bg-card'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <Checkbox
                                                    id={`assign-role-${role.id}`}
                                                    checked={checked}
                                                    onCheckedChange={() => toggleRole(role.name)}
                                                />
                                                <span className="font-semibold">{role.name}</span>
                                            </div>
                                            {checked && <Check className="h-3.5 w-3.5 text-purple-600" />}
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                        {/* 2. Permissions Matrix */}
                        <div>
                            {selectedRoles.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-border/80 p-8 text-center bg-muted/10">
                                    <Sparkles className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                                    <h4 className="text-sm font-semibold text-foreground">Select a Role to View Permissions</h4>
                                    <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                                        Choose an organizational role above to display and manipulate its permissions matrix for this user.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-center justify-between mb-2">
                                        <div>
                                            <Label className="text-sm font-bold text-foreground flex items-center gap-2">
                                                <Sparkles className="h-4 w-4 text-emerald-600" />
                                                <span>2. Active Permissions Matrix</span>
                                                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                                                    {selectedPermissions.length} Granted
                                                </span>
                                            </Label>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                Granular capabilities evaluated by route guards, navigation filters, and dashboard widgets.
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={resetToRoleDefaults}
                                            className="text-[11px] text-purple-600 hover:text-purple-700 dark:text-purple-400 font-medium hover:underline flex items-center gap-1"
                                        >
                                            <RotateCcw className="h-3 w-3" /> Reset to Role Defaults
                                        </button>
                                    </div>

                                    <div className="space-y-4 mt-3">
                                        {PERMISSION_CATEGORIES.map((category) => (
                                            <div key={category.title} className="rounded-xl border border-border/70 p-4 bg-muted/15">
                                                <div className="flex items-center justify-between mb-1">
                                                    <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">{category.title}</h4>
                                                    <span className="text-[10px] text-muted-foreground">
                                                        {category.permissions.filter((p) => selectedPermissions.includes(p.name)).length} of {category.permissions.length} active
                                                    </span>
                                                </div>
                                                <p className="text-[11px] text-muted-foreground mb-3">{category.description}</p>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                    {category.permissions.map((perm) => {
                                                        const isChecked = selectedPermissions.includes(perm.name);
                                                        return (
                                                            <label
                                                                key={perm.name}
                                                                htmlFor={`perm-${perm.name}`}
                                                                className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all text-xs ${
                                                                    isChecked
                                                                        ? 'bg-emerald-500/10 border-emerald-500/40 text-foreground'
                                                                        : 'border-border/50 text-muted-foreground hover:bg-muted/40 bg-card'
                                                                }`}
                                                            >
                                                                <Checkbox
                                                                    id={`perm-${perm.name}`}
                                                                    checked={isChecked}
                                                                    onCheckedChange={() => togglePermission(perm.name)}
                                                                    className="mt-0.5"
                                                                />
                                                                <div className="space-y-0.5">
                                                                    <div className={`font-semibold ${isChecked ? 'text-foreground' : 'text-foreground/80'}`}>
                                                                        {perm.label}
                                                                    </div>
                                                                    <p className="text-[10px] text-muted-foreground leading-tight">{perm.description}</p>
                                                                </div>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="p-4 px-6 border-t border-border/60 bg-muted/20 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>Summary:</span>
                            <span className="font-semibold text-foreground">{selectedRoles.length} role{selectedRoles.length !== 1 ? 's' : ''}</span>
                            <span>•</span>
                            <span className="font-semibold text-emerald-600 dark:text-emerald-400">{selectedPermissions.length} capabilities active</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button type="button" variant="outline" onClick={() => setTargetUser(null)} disabled={isSaving}>
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                onClick={handleSaveRoles}
                                disabled={isSaving}
                                className="gap-2 bg-purple-600 hover:bg-purple-700 text-white"
                            >
                                <ShieldCheck className="h-4 w-4" />
                                {isSaving ? 'Saving…' : 'Save Role & Permissions'}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* ── Provision User Modal ──────────────────────────────── */}
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent>
                    <form onSubmit={handleCreateSubmit}>
                        <DialogHeader>
                            <DialogTitle>Provision New User Account</DialogTitle>
                            <DialogDescription>
                                Create a verified account with any role tier across Applicants, Student Affairs, or System Administrators.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div>
                                <Label htmlFor="new-name">Full Name</Label>
                                <Input id="new-name" type="text" required value={createForm.data.name}
                                    onChange={(e) => createForm.setData('name', e.target.value)}
                                    placeholder="e.g. Dr. Eleanor Vance" className="mt-1" />
                                {createForm.errors.name && <p className="mt-1 text-xs text-red-500">{createForm.errors.name}</p>}
                            </div>
                            <div>
                                <Label htmlFor="new-email">University Email</Label>
                                <Input id="new-email" type="email" required value={createForm.data.email}
                                    onChange={(e) => createForm.setData('email', e.target.value)}
                                    placeholder="user@university.edu" className="mt-1" />
                                {createForm.errors.email && <p className="mt-1 text-xs text-red-500">{createForm.errors.email}</p>}
                            </div>
                            <div>
                                <Label htmlFor="new-password">Initial Password</Label>
                                <Input id="new-password" type="password" required value={createForm.data.password}
                                    onChange={(e) => createForm.setData('password', e.target.value)}
                                    placeholder="••••••••" className="mt-1" />
                                {createForm.errors.password && <p className="mt-1 text-xs text-red-500">{createForm.errors.password}</p>}
                            </div>
                            <div>
                                <Label htmlFor="new-role">Role Tier</Label>
                                <select id="new-role" value={createForm.data.role}
                                    onChange={(e) => createForm.setData('role', e.target.value)}
                                    className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50">
                                    <option value="student">Organization President (Organization Leader)</option>
                                    <option value="admin">Student Affairs Admin (Reviewer & Approver)</option>
                                    <option value="system_admin">Super Admin (Platform Administrator)</option>
                                </select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={createForm.processing} className="bg-purple-600 hover:bg-purple-700 text-white">
                                {createForm.processing ? 'Provisioning...' : 'Provision Account'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
