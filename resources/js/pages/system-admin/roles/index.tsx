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
import AppLayout from '@/layouts/app-layout';
import type { User } from '@/types/auth';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    Edit3,
    History,
    PlusCircle,
    Search,
    ShieldHalf,
    Trash2,
    UserCog,
    Users2,
} from 'lucide-react';
import { useState } from 'react';

interface Permission {
    id: number;
    name: string;
}

interface Role {
    id: number;
    name: string;
    guard_name: string;
    permissions: Permission[];
    users_count: number;
    created_at: string;
    updated_at: string;
}

interface AuditLog {
    id: number;
    action: string;
    subject_type: string | null;
    subject_id: number | null;
    subject_label: string | null;
    payload: Record<string, unknown> | null;
    created_at: string;
    performer: { name: string; email: string } | null;
}

interface PaginatedRoles {
    data: Role[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: Array<{ url: string | null; label: string; active: boolean }>;
}

interface Props {
    roles: PaginatedRoles;
    allPermissions: Permission[];
    auditLogs: AuditLog[];
    filters: { search?: string };
}

const actionLabels: Record<string, { label: string; color: string }> = {
    role_created: { label: 'Role Created', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' },
    role_updated: { label: 'Role Updated', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
    role_deleted: { label: 'Role Deleted', color: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' },
    role_assigned: { label: 'Roles Assigned', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300' },
    permission_created: { label: 'Permission Created', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' },
    permission_deleted: { label: 'Permission Deleted', color: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' },
};

export default function RolesIndex({ roles, auditLogs, filters }: Props) {
    const { auth } = usePage<{ auth: { user: User } }>().props;
    const [search, setSearch] = useState(filters.search ?? '');
    const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [showAudit, setShowAudit] = useState(false);

    function applySearch(e: React.FormEvent) {
        e.preventDefault();
        router.get('/system-admin/roles', { search }, { preserveState: true, replace: true });
    }

    function confirmDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/system-admin/roles/${deleteTarget.id}`, {
            onSuccess: () => setDeleteTarget(null),
            onFinish: () => setDeleting(false),
        });
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'System Administration', href: '/system-admin/dashboard' },
                { title: 'User Roles', href: '/system-admin/roles' },
            ]}
        >
            <Head title="User Roles — System Administration" />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8">
                {/* Page Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 shadow-lg shadow-purple-500/30">
                            <ShieldHalf className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 text-sm font-semibold text-purple-700 dark:text-purple-400">
                                <ShieldHalf className="h-4 w-4" />
                                System Administration Console
                            </div>
                            <h1 className="mt-0.5 text-2xl font-black text-foreground">User Role Management</h1>
                            <p className="text-sm text-muted-foreground">
                                {roles.total} defined role{roles.total !== 1 ? 's' : ''}. Create, edit, and assign
                                fine-grained roles to users across the platform.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            onClick={() => setShowAudit(true)}
                            className="gap-2"
                        >
                            <History className="h-4 w-4" />
                            Audit Log
                        </Button>
                        <Link href="/system-admin/roles/user-assignments">
                            <Button variant="outline" className="gap-2">
                                <UserCog className="h-4 w-4" />
                                Assign Roles
                            </Button>
                        </Link>
                        <Link href="/system-admin/roles/create">
                            <Button className="bg-purple-600 hover:bg-purple-700 text-white gap-2 shadow-sm">
                                <PlusCircle className="h-4 w-4" />
                                Create Role
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Search */}
                <div className="rounded-2xl border border-border bg-card p-4 shadow-none">
                    <form onSubmit={applySearch} className="flex gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                id="role-search"
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search roles by name…"
                                className="w-full rounded-xl border border-border bg-muted/40 py-2.5 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                            />
                        </div>
                        <Button type="submit" variant="secondary">
                            Search
                        </Button>
                        {search && (
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => {
                                    setSearch('');
                                    router.get('/system-admin/roles', {}, { replace: true });
                                }}
                            >
                                Clear
                            </Button>
                        )}
                    </form>
                </div>

                {/* Roles Grid */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {roles.data.length === 0 ? (
                        <div className="col-span-full rounded-2xl border border-dashed border-border bg-card py-16 text-center text-muted-foreground">
                            No roles found. Create your first role to get started.
                        </div>
                    ) : (
                        roles.data.map((role) => {
                            const isProtected = role.name === 'Super Admin';
                            return (
                                <div
                                    key={role.id}
                                    className={`group relative flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm transition-all duration-200 hover:shadow-md ${isProtected ? 'border-purple-300 dark:border-purple-700/60' : 'border-border'}`}
                                >
                                    {isProtected && (
                                        <div className="absolute -top-px left-4 right-4 h-0.5 rounded-full bg-gradient-to-r from-violet-500 to-purple-600" />
                                    )}

                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-bold text-foreground">{role.name}</h3>
                                                {isProtected && (
                                                    <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-bold text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
                                                        Protected
                                                    </span>
                                                )}
                                            </div>
                                            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                                                <Users2 className="h-3 w-3" />
                                                <span>
                                                    {role.users_count} user{role.users_count !== 1 ? 's' : ''}
                                                </span>
                                                <span>·</span>
                                                <span>{role.permissions.length} permission{role.permissions.length !== 1 ? 's' : ''}</span>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-1.5">
                                            <Link href={`/system-admin/roles/${role.id}/edit`}>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                                                    title="Edit role"
                                                >
                                                    <Edit3 className="h-3.5 w-3.5" />
                                                </Button>
                                            </Link>
                                            {!isProtected && (
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => setDeleteTarget(role)}
                                                    className="h-8 w-8 p-0 text-muted-foreground hover:text-red-500"
                                                    title="Delete role"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Permissions preview */}
                                    {role.permissions.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5">
                                            {role.permissions.slice(0, 6).map((p) => (
                                                <Badge
                                                    key={p.id}
                                                    variant="secondary"
                                                    className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                                                >
                                                    {p.name}
                                                </Badge>
                                            ))}
                                            {role.permissions.length > 6 && (
                                                <Badge variant="outline" className="rounded-full px-2 py-0.5 text-[10px]">
                                                    +{role.permissions.length - 6} more
                                                </Badge>
                                            )}
                                        </div>
                                    )}
                                    {role.permissions.length === 0 && (
                                        <p className="text-xs text-muted-foreground italic">No permissions assigned</p>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Pagination */}
                {roles.last_page > 1 && (
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                            Showing {roles.from}–{roles.to} of {roles.total} roles
                        </span>
                        <div className="flex items-center gap-1.5">
                            {roles.links.map((link, idx) => {
                                if (link.label.includes('Previous')) {
                                    return (
                                        <Button
                                            key={idx}
                                            variant="outline"
                                            size="sm"
                                            disabled={!link.url}
                                            onClick={() => link.url && router.get(link.url)}
                                            className="h-8 px-2"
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
                                            className="h-8 px-2"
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
                                        className={`h-8 w-8 p-0 text-xs ${link.active ? 'bg-purple-600 text-white' : ''}`}
                                    >
                                        {link.label}
                                    </Button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-red-600">
                            <Trash2 className="h-5 w-5" />
                            Delete Role
                        </DialogTitle>
                        <DialogDescription className="text-sm">
                            Are you sure you want to permanently delete the{' '}
                            <span className="font-semibold text-foreground">"{deleteTarget?.name}"</span> role?
                            {deleteTarget && deleteTarget.users_count > 0 && (
                                <span className="mt-2 block rounded-lg bg-red-50 p-3 text-red-700 dark:bg-red-900/20 dark:text-red-300">
                                    ⚠ This role has {deleteTarget.users_count} assigned user(s). You must
                                    reassign them before deletion.
                                </span>
                            )}
                            {deleteTarget && deleteTarget.users_count === 0 && (
                                <span className="mt-2 block text-muted-foreground">
                                    This action cannot be undone. All permission assignments for this role will be removed.
                                </span>
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            disabled={deleting || (deleteTarget?.users_count ?? 0) > 0}
                            onClick={confirmDelete}
                        >
                            {deleting ? 'Deleting…' : 'Delete Role'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Audit Log Dialog */}
            <Dialog open={showAudit} onOpenChange={setShowAudit}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <History className="h-5 w-5 text-purple-600" />
                            Role Audit Log
                        </DialogTitle>
                        <DialogDescription>Recent role management actions (last 30 events).</DialogDescription>
                    </DialogHeader>
                    <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
                        {auditLogs.length === 0 && (
                            <p className="py-8 text-center text-sm text-muted-foreground">No audit events yet.</p>
                        )}
                        {auditLogs.map((log) => {
                            const meta = actionLabels[log.action] ?? { label: log.action, color: 'bg-slate-100 text-slate-700' };
                            return (
                                <div key={log.id} className="flex items-start gap-3 rounded-xl border border-border bg-muted/20 p-3">
                                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${meta.color}`}>
                                        {meta.label}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-foreground truncate">
                                            {log.subject_label ?? '—'}
                                        </p>
                                        <p className="text-[10px] text-muted-foreground mt-0.5">
                                            by {log.performer?.name ?? 'Unknown'} · {new Date(log.created_at).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAudit(false)}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
