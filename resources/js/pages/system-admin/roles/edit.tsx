import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckSquare,
    FolderKanban,
    Lock,
    Save,
    Shield,
    ShieldAlert,
    Square,
} from 'lucide-react';
import React, { useMemo } from 'react';

interface Permission {
    id: number;
    name: string;
}

interface Role {
    id: number;
    name: string;
    guard_name: string;
    permissions: Permission[];
    created_at: string;
    updated_at: string;
}

interface Props {
    role: Role;
    allPermissions: Permission[];
}

function categorizePermission(name: string): string {
    const lower = name.toLowerCase();
    if (lower.includes('organization')) return 'Organization Management';
    if (lower.includes('role') || lower.includes('permission')) return 'Roles & Permissions';
    if (lower.includes('user')) return 'User Management';
    if (lower.includes('application')) return 'Accreditation & Applications';
    if (lower.includes('event')) return 'Events & Activities';
    return 'General';
}

export default function EditRole({ role, allPermissions }: Props) {
    const isSuperAdmin = role.name === 'Super Admin';

    const { data, setData, put, processing, errors } = useForm({
        name: role.name,
        description: '',
        permissions: role.permissions.map((p) => p.name),
    });

    // Group permissions
    const groupedPermissions = useMemo(() => {
        const groups: Record<string, Permission[]> = {};
        allPermissions.forEach((perm) => {
            const cat = categorizePermission(perm.name);
            if (!groups[cat]) groups[cat] = [];
            groups[cat].push(perm);
        });
        return groups;
    }, [allPermissions]);

    const handleTogglePermission = (name: string) => {
        if (isSuperAdmin) return;
        if (data.permissions.includes(name)) {
            setData(
                'permissions',
                data.permissions.filter((p) => p !== name)
            );
        } else {
            setData('permissions', [...data.permissions, name]);
        }
    };

    const handleSelectAll = () => {
        if (isSuperAdmin) return;
        setData('permissions', allPermissions.map((p) => p.name));
    };

    const handleDeselectAll = () => {
        if (isSuperAdmin) return;
        setData('permissions', []);
    };

    const handleToggleGroup = (groupPermissions: Permission[]) => {
        if (isSuperAdmin) return;
        const groupNames = groupPermissions.map((p) => p.name);
        const allInGroupSelected = groupNames.every((n) => data.permissions.includes(n));

        if (allInGroupSelected) {
            setData(
                'permissions',
                data.permissions.filter((n) => !groupNames.includes(n))
            );
        } else {
            const newPermissions = Array.from(new Set([...data.permissions, ...groupNames]));
            setData('permissions', newPermissions);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isSuperAdmin) return;
        put(`/system-admin/roles/${role.id}`);
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'System Administration', href: '/system-admin/dashboard' },
                { title: 'User Roles', href: '/system-admin/roles' },
                { title: `Edit: ${role.name}`, href: `/system-admin/roles/${role.id}/edit` },
            ]}
        >
            <Head title={`Edit Role: ${role.name} — System Administration`} />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8 max-w-5xl">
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
                                <Shield className="h-3.5 w-3.5" />
                                Edit Role Configuration
                            </div>
                            <h1 className="text-2xl font-black text-foreground flex items-center gap-2">
                                {role.name}
                                {isSuperAdmin && (
                                    <Badge variant="secondary" className="gap-1 text-xs">
                                        <Lock className="h-3 w-3" />
                                        Protected System Role
                                    </Badge>
                                )}
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-muted-foreground">
                            {data.permissions.length} of {allPermissions.length} permissions assigned
                        </Badge>
                    </div>
                </div>

                {isSuperAdmin && (
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-900 dark:text-amber-200 flex items-start gap-3">
                        <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="text-sm">
                            <p className="font-semibold">Protected Super Admin Role</p>
                            <p className="text-muted-foreground text-xs mt-0.5">
                                The Super Admin role possesses overarching permissions across all system modules and cannot be renamed or stripped of permissions.
                            </p>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info Card */}
                    <Card className="border border-border/60 shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-base font-semibold">Role Details</CardTitle>
                            <CardDescription>
                                Update the role title and organizational responsibilities.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">
                                    Role Name <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="max-w-md"
                                    disabled={isSuperAdmin}
                                    required
                                />
                                {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <textarea
                                    id="description"
                                    rows={3}
                                    placeholder="Describe the duties, authority level, and designated members for this role..."
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    disabled={isSuperAdmin}
                                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                />
                                {errors.description && (
                                    <p className="text-xs text-destructive">{errors.description}</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Permissions Card */}
                    <Card className="border border-border/60 shadow-sm">
                        <CardHeader>
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <CardTitle className="text-base font-semibold">Role Permissions</CardTitle>
                                    <CardDescription>
                                        Configure privileges granted to users holding this role.
                                    </CardDescription>
                                </div>
                                {!isSuperAdmin && (
                                    <div className="flex items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleSelectAll}
                                            className="h-8 gap-1.5 text-xs"
                                        >
                                            <CheckSquare className="h-3.5 w-3.5" />
                                            Select All
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleDeselectAll}
                                            className="h-8 gap-1.5 text-xs"
                                        >
                                            <Square className="h-3.5 w-3.5" />
                                            Clear All
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {Object.entries(groupedPermissions).map(([category, perms]) => {
                                const groupNames = perms.map((p) => p.name);
                                const isAllGroupSelected = groupNames.every((n) =>
                                    data.permissions.includes(n)
                                );

                                return (
                                    <div
                                        key={category}
                                        className="rounded-xl border border-border/50 bg-muted/20 p-4 transition-colors hover:border-border/80"
                                    >
                                        <div className="flex items-center justify-between pb-3 border-b border-border/40 mb-3">
                                            <div className="flex items-center gap-2">
                                                <FolderKanban className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                                <h3 className="text-sm font-semibold text-foreground">
                                                    {category}
                                                </h3>
                                                <Badge variant="secondary" className="text-xs font-normal">
                                                    {perms.filter((p) => data.permissions.includes(p.name)).length} / {perms.length}
                                                </Badge>
                                            </div>
                                            {!isSuperAdmin && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleToggleGroup(perms)}
                                                    className="h-7 text-xs text-muted-foreground hover:text-foreground"
                                                >
                                                    {isAllGroupSelected ? 'Deselect Group' : 'Select Group'}
                                                </Button>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                                            {perms.map((permission) => {
                                                const checked = data.permissions.includes(permission.name);
                                                return (
                                                    <label
                                                        key={permission.id}
                                                        htmlFor={`perm-${permission.id}`}
                                                        className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer border transition-all text-sm ${
                                                            checked
                                                                ? 'bg-purple-500/10 border-purple-500/30 text-purple-950 dark:text-purple-200 font-medium'
                                                                : 'bg-background/80 border-border/40 hover:bg-muted/40 text-muted-foreground hover:text-foreground'
                                                        } ${isSuperAdmin ? 'cursor-not-allowed opacity-80' : ''}`}
                                                    >
                                                        <Checkbox
                                                            id={`perm-${permission.id}`}
                                                            checked={checked}
                                                            disabled={isSuperAdmin}
                                                            onCheckedChange={() =>
                                                                handleTogglePermission(permission.name)
                                                            }
                                                        />
                                                        <span className="capitalize">
                                                            {permission.name}
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}

                            {errors.permissions && (
                                <p className="text-xs text-destructive">{errors.permissions}</p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Action Bar */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
                        <Link href="/system-admin/roles">
                            <Button type="button" variant="outline">
                                Back to Roles
                            </Button>
                        </Link>
                        {!isSuperAdmin && (
                            <Button
                                type="submit"
                                disabled={processing}
                                className="bg-purple-600 hover:bg-purple-700 text-white gap-2 shadow-md shadow-purple-500/20"
                            >
                                <Save className="h-4 w-4" />
                                {processing ? 'Saving Changes...' : 'Save Changes'}
                            </Button>
                        )}
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
