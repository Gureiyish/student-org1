import { useCan } from '@/components/can';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';
import {
    FolderKanban,
    LayoutGrid,
    PlusCircle,
    ShieldCheck,
    Users2,
} from 'lucide-react';

interface NavItemWithPermission extends NavItem {
    permission?: string;
    anyPermission?: string[];
}

const candidateNavItems: NavItemWithPermission[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
        colorAccent: 'cyan',
    },
    {
        title: 'New Application',
        href: '/portal/applications/create',
        icon: PlusCircle,
        permission: 'submit applications',
        colorAccent: 'blue',
    },
    {
        title: 'Submissions',
        href: '/portal/applications',
        icon: FolderKanban,
        permission: 'view applications',
        colorAccent: 'amber',
    },
    {
        title: 'Master Rulebook',
        href: '/portal/rulebook',
        icon: ShieldCheck,
        colorAccent: 'emerald',
    },
    {
        title: 'User Management',
        href: '/system-admin/users',
        icon: Users2,
        anyPermission: ['view users', 'manage users', 'manage user roles', 'view roles', 'manage roles'],
        colorAccent: 'purple',
    },
];

export function AppSidebar() {
    const { can, canAny, isSuperAdmin } = useCan();

    // Dynamically filter navigation items based on active granted permissions
    // Unauthorized links are completely pruned from the DOM
    const mainNavItems: NavItem[] = candidateNavItems.filter((item) => {
        if (isSuperAdmin) {
            return true;
        }
        if (item.permission && !can(item.permission)) {
            return false;
        }
        if (item.anyPermission && !canAny(item.anyPermission)) {
            return false;
        }
        return true;
    });

    // Always direct all users to /dashboard; the controller handles role-based rendering.

    return (
        <Sidebar collapsible="icon" variant="sidebar">
            <SidebarHeader className="p-3 group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:justify-center border-b border-white/[0.06]">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="h-12 hover:bg-white/[0.08] hover:border hover:border-white/10 rounded-xl transition-all duration-300 px-2.5 group-data-[collapsible=icon]:size-10 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:mx-auto"
                        >
                            <a href="/dashboard" className="flex items-center group-data-[collapsible=icon]:justify-center w-full">
                                <AppLogo />
                            </a>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="py-3">
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter className="p-3 group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:justify-center border-t border-white/[0.06]">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

