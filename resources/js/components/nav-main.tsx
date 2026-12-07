import { Link, router, usePage } from '@inertiajs/react';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types';
import { useEffect, useState } from 'react';

function checkIsActive(href: string, path: string): boolean {
    if (href === '/dashboard') {
        return (
            path === '/dashboard' ||
            path === '/student/dashboard' ||
            path === '/admin/dashboard' ||
            path === '/system-admin/dashboard'
        );
    }
    if (href === '/portal/applications/create') {
        return path === '/portal/applications/create';
    }
    if (href === '/portal/applications') {
        return (
            path === '/portal/applications' ||
            (path.startsWith('/portal/applications/') && path !== '/portal/applications/create')
        );
    }
    if (href === '/system-admin/users') {
        return path.startsWith('/system-admin/users');
    }
    if (href === '/system-admin/roles/user-assignments') {
        return path.startsWith('/system-admin/roles') || path.startsWith('/system-admin/permissions');
    }
    if (href === '/portal/rulebook') {
        return path.startsWith('/portal/rulebook');
    }
    return path === href || path.startsWith(href + '/');
}

export function NavMain({ items }: { items: NavItem[] }) {
    const page = usePage();
    const currentPath = new URL(
        page.url,
        typeof window !== 'undefined' ? window.location.origin : 'http://localhost'
    ).pathname;

    const [pendingHref, setPendingHref] = useState<string | null>(null);

    useEffect(() => {
        const unregisterFinish = router.on('finish', () => {
            setPendingHref(null);
        });
        return () => {
            unregisterFinish();
        };
    }, []);

    return (
        <SidebarGroup className="px-2.5 py-1">
            <SidebarGroupLabel className="text-xs font-bold tracking-widest text-slate-400/80 uppercase px-3 py-2 mb-1.5">
                Platform
            </SidebarGroupLabel>
            <SidebarMenu className="space-y-1.5">
                {items.map((item) => {
                    const itemHref = item.href as string;
                    const active = pendingHref
                        ? itemHref === pendingHref
                        : checkIsActive(itemHref, currentPath);

                    return (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                size="lg"
                                isActive={active}
                                tooltip={{ children: item.title }}
                                className={cn(
                                    'sidebar-nav-btn group relative h-11 px-3.5 py-2.5 rounded-xl text-[15px] font-medium border border-transparent text-slate-200/90 gap-3 [&>svg]:size-5! [&>svg]:shrink-0',
                                    'group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:mx-auto',
                                    active && 'is-active font-semibold backdrop-blur-md text-white'
                                )}
                            >
                                <Link
                                    href={item.href}
                                    prefetch
                                    className="flex items-center group-data-[collapsible=icon]:justify-center w-full"
                                    onClick={() => setPendingHref(itemHref)}
                                >
                                    {active && (
                                        <span
                                            className="absolute left-1 top-2 bottom-2 w-1.25 rounded-full bg-[rgb(6,182,212)] shadow-[0_0_10px_rgba(6,182,212,0.95)] transition-all duration-300 group-data-[collapsible=icon]:hidden"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {item.icon && (
                                        <>
                                            {pendingHref === itemHref ? (
                                                <span className="sidebar-nav-spinner" aria-label="Loading" />
                                            ) : (
                                                <item.icon
                                                    className={cn(
                                                        'size-5 shrink-0 transition-[color,filter] duration-300',
                                                        active ? 'text-[rgb(6,182,212)]' : 'text-slate-400'
                                                    )}
                                                />
                                            )}
                                        </>
                                    )}
                                    <span className="truncate transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-data-[collapsible=icon]:hidden">
                                        {item.title}
                                    </span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
