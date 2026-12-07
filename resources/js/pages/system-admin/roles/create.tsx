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
    PlusCircle,
    Save,
    Shield,
    ShieldCheck,
    Square,
} from 'lucide-react';
import React, { useMemo } from 'react';

interface Permission {
    id: number;
    name: string;
}

interface Props {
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

export default function CreateRole({ allPermissions }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        description: '',
        permissions: [] as string[],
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
        setData('permissions', allPermissions.map((p) => p.name));
    };

    const handleDeselectAll = () => {
        setData('permissions', []);
    };

    const handleToggleGroup = (groupPermissions: Permission[]) => {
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
        post('/system-admin/roles');
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'System Administration', href: '/system-admin/dashboard' },
                { title: 'User Roles', href: '/system-admin/roles' },
                { title: 'Create Role', href: '/system-admin/roles/create' },
            ]}
        >
            <Head title="Create New Role — System Administration" />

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
                                Role Configuration
                            </div>
                            <h1 className="text-2xl font-black text-foreground">Create New Role</h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-muted-foreground">
                            {data.permissions.length} of {allPermissions.length} permissions assigned
                        </Badge>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info Card */}
                    <Card className="border border-border/60 shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-base font-semibold">Role Details</CardTitle>
                            <CardDescription>
                                Give this role a distinctive title and specify its organizational scope.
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
                                    placeholder="e.g. Committee Head, Event Coordinator"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="max-w-md"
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
                                        Select the privileges granted to users holding this role.
                                    </CardDescription>
                                </div>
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
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {Object.entries(groupedPermissions).map(([category, perms]) => {
                                const groupNames = perms.map((p) => p.name);
                                const isAllGroupSelected = groupNames.every((n) =>
                                    data.permissions.includes(n)
                                );
                                const someSelected = groupNames.some((n) =>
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
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleToggleGroup(perms)}
                                                className="h-7 text-xs text-muted-foreground hover:text-foreground"
                                            >
                                                {isAllGroupSelected ? 'Deselect Group' : 'Select Group'}
                                            </Button>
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
                                                        }`}
                                                    >
                                                        <Checkbox
                                                            id={`perm-${permission.id}`}
                                                            checked={checked}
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
                                Cancel
                            </Button>
                        </Link>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="bg-purple-600 hover:bg-purple-700 text-white gap-2 shadow-md shadow-purple-500/20"
                        >
                            <Save className="h-4 w-4" />
                            {processing ? 'Creating Role...' : 'Create Role'}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
