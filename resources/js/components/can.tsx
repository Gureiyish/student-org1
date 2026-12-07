import { usePage } from '@inertiajs/react';
import React, { useMemo } from 'react';
import type { User } from '@/types/auth';

interface CanProps {
    permission?: string;
    any?: string[];
    all?: string[];
    role?: string;
    children: React.ReactNode;
    fallback?: React.ReactNode;
}

export function useCan() {
    const { auth } = usePage<{ auth: { user?: User & { permissions?: string[]; roles?: string[]; is_super_admin?: boolean } } }>().props;
    const user = auth?.user;

    const isSuperAdmin = Boolean(user?.is_super_admin || user?.role === 'system_admin');
    const permissions = useMemo(() => new Set(user?.permissions || []), [user?.permissions]);
    const roles = useMemo(() => new Set(user?.roles || []), [user?.roles]);

    return {
        isSuperAdmin,
        can: (permission: string) => isSuperAdmin || permissions.has(permission),
        canAny: (perms: string[]) => isSuperAdmin || perms.some((p) => permissions.has(p)),
        canAll: (perms: string[]) => isSuperAdmin || perms.every((p) => permissions.has(p)),
        hasRole: (roleName: string) => isSuperAdmin || roles.has(roleName),
    };
}

export function Can({ permission, any, all, role, children, fallback = null }: CanProps) {
    const { can, canAny, canAll, hasRole } = useCan();

    if (permission && !can(permission)) {
        return <>{fallback}</>;
    }
    if (any && !canAny(any)) {
        return <>{fallback}</>;
    }
    if (all && !canAll(all)) {
        return <>{fallback}</>;
    }
    if (role && !hasRole(role)) {
        return <>{fallback}</>;
    }

    return <>{children}</>;
}
