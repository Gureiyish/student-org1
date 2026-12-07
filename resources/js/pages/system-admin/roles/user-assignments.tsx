import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import type { User as AuthUser } from '@/types/auth';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    ChevronLeft,
    ChevronRight,
    Clock,
    Filter,
    Layers,
    RotateCcw,
    Search,
    Shield,
    ShieldAlert,
    ShieldCheck,
    Sparkles,
    UserCog,
    Users2,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';

interface PermissionOption {
    id: number;
    name: string;
}

interface RoleOption {
    id: number;
    name: string;
    permissions?: PermissionOption[];
}

interface UserRecord {
    id: number;
    name: string;
    email: string;
    role?: string;
    active?: boolean;
    has_custom_permissions?: boolean;
    active_permissions?: string[];
    roles: RoleOption[];
    permissions?: PermissionOption[];
    created_at: string;
}

interface PaginatedUsers {
    data: UserRecord[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: Array<{ url: string | null; label: string; active: boolean }>;
}

interface Props {
    users: PaginatedUsers;
    allRoles: RoleOption[];
    allPermissions?: PermissionOption[];
    filters: { search?: string; role?: string };
}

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
    'Super Admin': PERMISSION_CATEGORIES.flatMap((c) => c.permissions.map((p) => p.name)),
    'Student Affairs Admin': [
        'view organizations',
        'approve organizations',
        'edit organizations',
        'view users',
        'view applications',
        'review applications',
        'approve applications',
        'reject applications',
        'view events',
        'view roles',
    ],
    'Organization President': [
        'submit applications',
        'view applications',
        'view organizations',
        'create organizations',
        'edit organizations',
        'view events',
        'create events',
        'edit events',
        'delete events',
        'view users',
        'manage user roles',
    ],
};

export default function UserAssignments({ users, allRoles, filters }: Props) {
    const { auth } = usePage<{ auth: { user: AuthUser } }>().props;
    const [search, setSearch] = useState(filters.search ?? '');
    const [selectedRoleFilter, setSelectedRoleFilter] = useState(filters.role ?? 'all');

    // Dialog state for consolidated role and permission matrix assignment
    const [targetUser, setTargetUser] = useState<UserRecord | null>(null);
    const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    function applyFilters(e?: React.FormEvent) {
        if (e) e.preventDefault();
        router.get(
            '/system-admin/roles/user-assignments',
            {
                search: search || undefined,
                role: selectedRoleFilter !== 'all' ? selectedRoleFilter : undefined,
            },
            { preserveState: true, replace: true }
        );
    }

    function openRoleEditor(user: UserRecord) {
        setTargetUser(user);
        const roles = user.roles ? user.roles.map((r) => r.name) : [];
        setSelectedRoles(roles);

        // 1. Prefer user's active/custom permissions if explicitly saved
        const customActive = (user as any).active_permissions as string[] | undefined;
        if (customActive && Array.isArray(customActive) && customActive.length > 0) {
            setSelectedPermissions(customActive);
            return;
        }

        if (user.has_custom_permissions && user.permissions) {
            setSelectedPermissions(user.permissions.map((p) => p.name));
            return;
        }

        // 2. Otherwise auto-populate from assigned roles
        const userPerms = new Set<string>();
        roles.forEach((rName) => {
            const foundRole = allRoles.find((r) => r.name === rName);
            if (foundRole?.permissions) {
                foundRole.permissions.forEach((p) => userPerms.add(p.name));
            } else if (ROLE_PRESET_MAP[rName]) {
                ROLE_PRESET_MAP[rName].forEach((p) => userPerms.add(p));
            }
        });

        setSelectedPermissions(Array.from(userPerms));
    }

    // Dynamic auto-checking: selecting a role preset automatically populates permissions
    function toggleRole(roleName: string) {
        const isCurrentlySelected = selectedRoles.includes(roleName);
        let nextRoles: string[];
        if (isCurrentlySelected) {
            nextRoles = selectedRoles.filter((r) => r !== roleName);
        } else {
            nextRoles = [...selectedRoles, roleName];
        }

        setSelectedRoles(nextRoles);

        if (nextRoles.length === 0) {
            setSelectedPermissions([]);
            return;
        }

        // Auto-check designated permissions when a role is selected
        if (!isCurrentlySelected) {
            const autoPerms = new Set(selectedPermissions);
            const foundRole = allRoles.find((r) => r.name === roleName);
            if (foundRole?.permissions && foundRole.permissions.length > 0) {
                foundRole.permissions.forEach((p) => autoPerms.add(p.name));
            } else if (ROLE_PRESET_MAP[roleName]) {
                ROLE_PRESET_MAP[roleName].forEach((p) => autoPerms.add(p));
            }
            setSelectedPermissions(Array.from(autoPerms));
        }
    }

    function resetToRoleDefaults() {
        const perms = new Set<string>();
        selectedRoles.forEach((rName) => {
            const foundRole = allRoles.find((r) => r.name === rName);
            if (foundRole?.permissions && foundRole.permissions.length > 0) {
                foundRole.permissions.forEach((p) => perms.add(p.name));
            } else if (ROLE_PRESET_MAP[rName]) {
                ROLE_PRESET_MAP[rName].forEach((p) => perms.add(p));
            }
        });
        setSelectedPermissions(Array.from(perms));
    }

    function togglePermission(permissionName: string) {
        if (selectedPermissions.includes(permissionName)) {
            setSelectedPermissions(selectedPermissions.filter((p) => p !== permissionName));
        } else {
            setSelectedPermissions([...selectedPermissions, permissionName]);
        }
    }

    function handleSaveRoles() {
        if (!targetUser) return;
        setIsSaving(true);
        router.post(
            `/system-admin/roles/users/${targetUser.id}/assign`,
            {
                roles: selectedRoles,
                permissions: selectedPermissions,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setTargetUser(null);
                },
                onFinish: () => setIsSaving(false),
            }
        );
    }

    const isSelf = targetUser?.id === auth.user.id;

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'System Administration', href: '/system-admin/dashboard' },
                { title: 'User Roles', href: '/system-admin/roles/user-assignments' },
                { title: 'User Assignments', href: '/system-admin/roles/user-assignments' },
            ]}
        >
            <Head title="Assign User Roles — System Administration" />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Link href="/system-admin/users">
                            <Button variant="outline" size="icon" className="h-9 w-9">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                                <UserCog className="h-3.5 w-3.5" />
                                Permission-Based Access Control
                            </div>
                            <h1 className="text-2xl font-black text-foreground">User Role &amp; Permission Assignments</h1>
                            <p className="text-sm text-muted-foreground">
                                Assign organizational roles to dynamically toggle granular capabilities across applications, organizations, and events.
                            </p>
                        </div>
                    </div>

                    <Link href="/system-admin/roles">
                        <Button variant="outline" className="gap-2">
                            <Shield className="h-4 w-4" />
                            Manage Role Definitions ({allRoles.length})
                        </Button>
                    </Link>
                </div>

                {/* Filter and Search Bar */}
                <Card className="border border-border/60 shadow-xs">
                    <CardContent className="p-4">
                        <form
                            onSubmit={applyFilters}
                            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                                <div className="relative flex-1 max-w-md">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type="text"
                                        placeholder="Search by name or email..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="pl-9 h-9"
                                    />
                                </div>

                                <div className="flex items-center gap-2">
                                    <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
                                    <select
                                        value={selectedRoleFilter}
                                        onChange={(e) => {
                                            setSelectedRoleFilter(e.target.value);
                                            router.get(
                                                '/system-admin/roles/user-assignments',
                                                {
                                                    search: search || undefined,
                                                    role: e.target.value !== 'all' ? e.target.value : undefined,
                                                },
                                                { preserveState: true, replace: true }
                                            );
                                        }}
                                        className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
                                    >
                                        <option value="all">All Roles Filter</option>
                                        {allRoles.map((r) => (
                                            <option key={r.id} value={r.name}>
                                                {r.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <Button type="submit" variant="secondary" size="sm" className="h-9">
                                Search
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Users Table */}
                <Card className="border border-border/60 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="border-b border-border/60 bg-muted/40 text-xs font-semibold text-muted-foreground">
                                    <th className="py-3 px-4">User</th>
                                    <th className="py-3 px-4">Assigned Roles</th>
                                    <th className="py-3 px-4">Capabilities &amp; Permissions</th>
                                    <th className="py-3 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/40">
                                {users.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="py-12 text-center text-muted-foreground">
                                            <Users2 className="h-8 w-8 mx-auto mb-2 opacity-40" />
                                            No users found matching your search criteria.
                                        </td>
                                    </tr>
                                ) : (
                                    users.data.map((user) => {
                                        const isCurrentUser = user.id === auth.user.id;
                                        const rolesCount = user.roles?.length || 0;
                                        const permissionsCount = user.permissions?.length || 0;

                                        return (
                                            <tr
                                                key={user.id}
                                                className="hover:bg-muted/20 transition-colors"
                                            >
                                                <td className="py-3.5 px-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 font-bold text-xs uppercase">
                                                            {user.name.substring(0, 2)}
                                                        </div>
                                                        <div>
                                                            <div className="font-semibold text-foreground flex items-center gap-1.5">
                                                                {user.name}
                                                                {isCurrentUser && (
                                                                    <Badge variant="outline" className="text-[10px] py-0 px-1 font-normal text-purple-600">
                                                                        You
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                {user.email}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-4">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {rolesCount > 0 ? (
                                                            user.roles.map((r) => (
                                                                <Badge
                                                                    key={r.id}
                                                                    variant="outline"
                                                                    className={`text-xs font-semibold ${
                                                                        r.name === 'Super Admin'
                                                                            ? 'border-purple-500/50 bg-purple-500/10 text-purple-700 dark:text-purple-300'
                                                                            : r.name === 'Admin' || r.name === 'Student Affairs Admin'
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
                                                            <Badge
                                                                variant="outline"
                                                                className="border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-semibold inline-flex items-center gap-1"
                                                            >
                                                                <Clock className="h-3 w-3" />
                                                                Pending Role Assignment
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-4">
                                                    {rolesCount > 0 ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                                                            <ShieldCheck className="h-3 w-3" />
                                                            {permissionsCount} direct capabilities active
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                                                            <Clock className="h-3 w-3" />
                                                            Awaiting Role Activation
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="py-3.5 px-4 text-right">
                                                    <Button
                                                        variant={rolesCount === 0 ? 'default' : 'outline'}
                                                        size="sm"
                                                        onClick={() => openRoleEditor(user)}
                                                        className={`h-8 gap-1.5 text-xs font-medium ${
                                                            rolesCount === 0
                                                                ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-xs'
                                                                : 'hover:border-purple-500/50 hover:text-purple-600'
                                                        }`}
                                                    >
                                                        <UserCog className={`h-3.5 w-3.5 ${rolesCount === 0 ? 'text-white' : 'text-purple-600'}`} />
                                                        {rolesCount === 0 ? 'Assign Role (Approve)' : 'Manage Roles & Permissions'}
                                                    </Button>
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
                        <div className="flex items-center justify-between px-4 py-3 border-t border-border/40 text-xs text-muted-foreground">
                            <div>
                                Showing <span className="font-semibold text-foreground">{users.from}</span> to{' '}
                                <span className="font-semibold text-foreground">{users.to}</span> of{' '}
                                <span className="font-semibold text-foreground">{users.total}</span> users
                            </div>
                            <div className="flex items-center gap-1">
                                {users.links.map((link, idx) => {
                                    if (link.label.includes('Previous')) {
                                        return (
                                            <Button
                                                key={idx}
                                                variant="outline"
                                                size="sm"
                                                disabled={!link.url}
                                                onClick={() => link.url && router.get(link.url)}
                                                className="h-7 w-7 p-0"
                                            >
                                                <ChevronLeft className="h-3.5 w-3.5" />
                                            </Button>
                                        );
                                    }
                                    if (link.label.includes('Next')) {
                                        return (
                                            <Button
                                                key={idx}
                                                variant="outline"
                                                size="sm"
                                                disabled={!link.url}
                                                onClick={() => link.url && router.get(link.url)}
                                                className="h-7 w-7 p-0"
                                            >
                                                <ChevronRight className="h-3.5 w-3.5" />
                                            </Button>
                                        );
                                    }
                                    return (
                                        <Button
                                            key={idx}
                                            variant={link.active ? 'default' : 'outline'}
                                            size="sm"
                                            disabled={!link.url}
                                            onClick={() => link.url && router.get(link.url)}
                                            className="h-7 px-2 text-xs"
                                        >
                                            <span dangerouslySetInnerHTML={{ __html: link.label }} />
                                        </Button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </Card>

                {/* Pure Dynamic Role & Permission Assignment Modal */}
                <Dialog open={!!targetUser} onOpenChange={(open) => !open && setTargetUser(null)}>
                    <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
                        {/* Header */}
                        <div className="p-6 pb-4 border-b border-border/60 bg-muted/20">
                            <DialogHeader>
                                <div className="flex items-center justify-between">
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
                                </div>
                                <DialogDescription className="text-xs text-muted-foreground mt-2">
                                    Assign organizational positions to auto-populate the designated permissions matrix, or check specific capabilities directly.
                                </DialogDescription>
                            </DialogHeader>

                            {isSelf && (
                                <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                                    <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                                    <div>
                                        <strong>Current Session Protection:</strong> You are modifying your own account. Super Admin access cannot be self-revoked to prevent permanent platform lockout.
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Scrollable Body */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* Section 1: Organizational & Custom Roles (The Primary Tool) */}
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
                                            Selecting an organizational position will dynamically auto-check its designated permissions below.
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (isSelf) {
                                                    setSelectedRoles(['Super Admin']);
                                                    setSelectedPermissions(ROLE_PRESET_MAP['Super Admin'] || []);
                                                } else {
                                                    setSelectedRoles([]);
                                                    setSelectedPermissions([]);
                                                }
                                            }}
                                            className="text-[11px] text-muted-foreground hover:text-foreground font-medium hover:underline flex items-center gap-1"
                                        >
                                            <RotateCcw className="h-3 w-3" />
                                            Reset
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
                                    {allRoles.map((role) => {
                                        const checked = selectedRoles.includes(role.name);
                                        const isSuperAdminRole = role.name === 'Super Admin';
                                        const isDisabled = isSelf && isSuperAdminRole;

                                        return (
                                            <label
                                                key={role.id}
                                                htmlFor={`assign-role-${role.id}`}
                                                className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all text-xs ${
                                                    checked
                                                        ? 'bg-purple-500/10 border-purple-500/40 text-purple-950 dark:text-purple-200 shadow-xs'
                                                        : 'border-border/60 hover:bg-muted/40 text-foreground bg-card'
                                                } ${isDisabled ? 'cursor-not-allowed opacity-75' : ''}`}
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <Checkbox
                                                        id={`assign-role-${role.id}`}
                                                        checked={checked}
                                                        disabled={isDisabled}
                                                        onCheckedChange={() => toggleRole(role.name)}
                                                    />
                                                    <span className="font-semibold">{role.name}</span>
                                                </div>
                                                {isSuperAdminRole && (
                                                    <Badge variant="outline" className="text-[10px] py-0 px-1 text-purple-600 border-purple-300">
                                                        Full Access
                                                    </Badge>
                                                )}
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Section 2: Dynamic Permissions Matrix (Auto-Synced + Direct Override) */}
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
                                                <div
                                                    key={category.title}
                                                    className="rounded-xl border border-border/70 p-4 bg-muted/15"
                                                >
                                                    <div className="flex items-center justify-between mb-1">
                                                        <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                                                            {category.title}
                                                        </h4>
                                                        <span className="text-[10px] text-muted-foreground">
                                                            {category.permissions.filter((p) => selectedPermissions.includes(p.name)).length} of {category.permissions.length} active
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-muted-foreground mb-3">
                                                        {category.description}
                                                    </p>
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
                                                                        <p className="text-[10px] text-muted-foreground leading-tight">
                                                                            {perm.description}
                                                                        </p>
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
                                <span className="font-semibold text-foreground">
                                    {selectedRoles.length} role{selectedRoles.length !== 1 ? 's' : ''}
                                </span>
                                <span>•</span>
                                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                    {selectedPermissions.length} capabilities active
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setTargetUser(null)}
                                    disabled={isSaving}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="button"
                                    onClick={handleSaveRoles}
                                    disabled={isSaving}
                                    className="bg-purple-600 hover:bg-purple-700 text-white gap-1.5 shadow-xs"
                                >
                                    <Check className="h-4 w-4" />
                                    {isSaving ? 'Applying...' : 'Save Role & Permissions'}
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
