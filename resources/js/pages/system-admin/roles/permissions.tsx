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
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    ChevronLeft,
    ChevronRight,
    KeyRound,
    PlusCircle,
    Search,
    Shield,
    Trash2,
} from 'lucide-react';
import React, { useState } from 'react';

interface PermissionRecord {
    id: number;
    name: string;
    guard_name: string;
    created_at: string;
}

interface PaginatedPermissions {
    data: PermissionRecord[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: Array<{ url: string | null; label: string; active: boolean }>;
}

interface Props {
    permissions: PaginatedPermissions;
    filters: { search?: string };
}

export default function PermissionsManagement({ permissions, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<PermissionRecord | null>(null);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
    });

    function applySearch(e: React.FormEvent) {
        e.preventDefault();
        router.get(
            '/system-admin/permissions',
            { search: search || undefined },
            { preserveState: true, replace: true }
        );
    }

    function handleCreatePermission(e: React.FormEvent) {
        e.preventDefault();
        post('/system-admin/permissions', {
            onSuccess: () => {
                setIsCreateOpen(false);
                reset('name');
            },
        });
    }

    function confirmDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/system-admin/permissions/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
            onFinish: () => setDeleting(false),
        });
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'System Administration', href: '/system-admin/dashboard' },
                { title: 'User Roles', href: '/system-admin/roles' },
                { title: 'Permissions', href: '/system-admin/permissions' },
            ]}
        >
            <Head title="System Permissions — System Administration" />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Link href="/system-admin/roles">
                            <Button variant="outline" size="icon" className="h-9 w-9">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                                <KeyRound className="h-3.5 w-3.5" />
                                Permission Definitions
                            </div>
                            <h1 className="text-2xl font-black text-foreground">System Permissions</h1>
                            <p className="text-sm text-muted-foreground">
                                Manage individual permission identifiers granted across student organization roles.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            onClick={() => setIsCreateOpen(true)}
                            className="bg-purple-600 hover:bg-purple-700 text-white gap-2 shadow-sm"
                        >
                            <PlusCircle className="h-4 w-4" />
                            New Permission
                        </Button>
                    </div>
                </div>

                {/* Filter and Search */}
                <Card className="border border-border/60 shadow-xs">
                    <CardContent className="p-4">
                        <form onSubmit={applySearch} className="flex gap-2 max-w-md">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="text"
                                    placeholder="Search permissions..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-9 h-9"
                                />
                            </div>
                            <Button type="submit" variant="secondary" size="sm" className="h-9">
                                Filter
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Permissions Grid */}
                <Card className="border border-border/60 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="border-b border-border/60 bg-muted/40 text-xs font-semibold text-muted-foreground">
                                    <th className="py-3 px-4">Permission Name</th>
                                    <th className="py-3 px-4">Guard</th>
                                    <th className="py-3 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/40">
                                {permissions.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={3} className="py-12 text-center text-muted-foreground">
                                            <KeyRound className="h-8 w-8 mx-auto mb-2 opacity-40" />
                                            No permissions found matching your search.
                                        </td>
                                    </tr>
                                ) : (
                                    permissions.data.map((perm) => (
                                        <tr
                                            key={perm.id}
                                            className="hover:bg-muted/20 transition-colors"
                                        >
                                            <td className="py-3 px-4">
                                                <div className="font-semibold text-foreground flex items-center gap-2">
                                                    <KeyRound className="h-3.5 w-3.5 text-purple-600" />
                                                    <span className="font-mono text-xs">{perm.name}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <Badge variant="secondary" className="text-[10px]">
                                                    {perm.guard_name}
                                                </Badge>
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => setDeleteTarget(perm)}
                                                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {permissions.last_page > 1 && (
                        <div className="flex items-center justify-between px-4 py-3 border-t border-border/40 text-xs text-muted-foreground">
                            <div>
                                Showing <span className="font-semibold text-foreground">{permissions.from}</span> to{' '}
                                <span className="font-semibold text-foreground">{permissions.to}</span> of{' '}
                                <span className="font-semibold text-foreground">{permissions.total}</span> permissions
                            </div>
                            <div className="flex items-center gap-1">
                                {permissions.links.map((link, idx) => {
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

                {/* Create Permission Dialog */}
                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogContent className="sm:max-w-md">
                        <form onSubmit={handleCreatePermission}>
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <KeyRound className="h-5 w-5 text-purple-600" />
                                    Create Permission
                                </DialogTitle>
                                <DialogDescription>
                                    Add a granular permission slug (e.g. <code>view audit logs</code>,{' '}
                                    <code>export finances</code>).
                                </DialogDescription>
                            </DialogHeader>

                            <div className="py-4 space-y-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="perm-name">
                                        Permission Slug <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="perm-name"
                                        placeholder="e.g. approve event budget"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        required
                                    />
                                    {errors.name && (
                                        <p className="text-xs text-destructive">{errors.name}</p>
                                    )}
                                </div>
                            </div>

                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsCreateOpen(false)}
                                    disabled={processing}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-purple-600 hover:bg-purple-700 text-white gap-1.5"
                                >
                                    <Check className="h-4 w-4" />
                                    {processing ? 'Saving...' : 'Create Permission'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Delete Confirmation Dialog */}
                <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle className="text-destructive flex items-center gap-2">
                                <Trash2 className="h-5 w-5" />
                                Delete Permission
                            </DialogTitle>
                            <DialogDescription>
                                Are you sure you want to delete permission{' '}
                                <code className="font-semibold text-foreground">
                                    {deleteTarget?.name}
                                </code>
                                ? This will revoke it from any role currently granting it.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-2">
                            <Button
                                variant="outline"
                                onClick={() => setDeleteTarget(null)}
                                disabled={deleting}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={confirmDelete}
                                disabled={deleting}
                            >
                                {deleting ? 'Deleting...' : 'Delete Permission'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
