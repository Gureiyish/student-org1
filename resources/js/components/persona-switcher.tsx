import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { User } from '@/types/auth';
import { router, usePage } from '@inertiajs/react';
import { ArrowLeftRight, GraduationCap, ServerCog, ShieldCheck, UserCheck } from 'lucide-react';
import { useState } from 'react';

export function PersonaSwitcher() {
    const { auth } = usePage<{ auth: { user: User } }>().props;
    const user = auth?.user;
    const [switching, setSwitching] = useState(false);

    const role = user?.role;

    const handleSwitch = (targetRole: 'system_admin' | 'admin' | 'student') => {
        if (switching) return;
        setSwitching(true);
        router.post(
            '/portal/switch-persona',
            { role: targetRole },
            {
                onFinish: () => setSwitching(false),
            }
        );
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 border-border/80 bg-background/80 px-2.5 text-xs font-medium backdrop-blur-xs shadow-xs hover:bg-muted/80"
                >
                    {role === 'system_admin' ? (
                        <>
                            <ServerCog className="h-3.5 w-3.5 text-purple-700 dark:text-purple-400" />
                            <span className="font-semibold text-foreground">Super Admin</span>
                            <Badge variant="secondary" className="h-4 px-1 text-[10px] bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300">
                                System
                            </Badge>
                        </>
                    ) : role === 'admin' ? (
                        <>
                            <ShieldCheck className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                            <span className="font-semibold text-foreground">Admin User</span>
                            <Badge variant="secondary" className="h-4 px-1 text-[10px] bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                Student Affairs
                            </Badge>
                        </>
                    ) : (
                        <>
                            <GraduationCap className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span className="font-semibold text-foreground">Student President</span>
                            <Badge variant="secondary" className="h-4 px-1 text-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                President
                            </Badge>
                        </>
                    )}
                    <ArrowLeftRight className="ml-0.5 h-3 w-3 text-muted-foreground" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 p-2 bg-popover border border-border text-popover-foreground">
                <DropdownMenuLabel className="px-2 py-1.5 text-xs font-normal text-muted-foreground">
                    System User Switcher (3 Authorized Users)
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-border" />

                {/* Switch to Super Admin */}
                <DropdownMenuItem
                    onClick={() => handleSwitch('system_admin')}
                    disabled={switching}
                    className={`flex items-start gap-2.5 rounded-lg p-2.5 cursor-pointer ${role === 'system_admin' ? 'bg-purple-500/10 text-purple-950 dark:text-purple-200' : 'hover:bg-muted/60'}`}
                >
                    <div className="p-1.5 rounded-md bg-purple-500/20 text-purple-700 dark:text-purple-300 shrink-0 mt-0.5">
                        <ServerCog className="h-4 w-4" />
                    </div>
                    <div className="flex flex-col flex-1">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-foreground">Super Admin User</span>
                            {role === 'system_admin' && <UserCheck className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />}
                        </div>
                        <span className="text-[11px] text-muted-foreground mt-0.5">
                            Super Admin • Platform &amp; Security Control
                        </span>
                        <span className="text-[10px] text-purple-700 dark:text-purple-300 mt-1 font-medium">
                            Full system administration, roles &amp; permissions.
                        </span>
                    </div>
                </DropdownMenuItem>

                {/* Switch to Admin */}
                <DropdownMenuItem
                    onClick={() => handleSwitch('admin')}
                    disabled={switching}
                    className={`flex items-start gap-2.5 rounded-lg p-2.5 cursor-pointer mt-1 ${role === 'admin' ? 'bg-muted text-foreground' : 'hover:bg-muted/60'}`}
                >
                    <div className="p-1.5 rounded-md bg-muted text-foreground shrink-0 mt-0.5">
                        <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="flex flex-col flex-1">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-foreground">Admin User</span>
                            {role === 'admin' && <UserCheck className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />}
                        </div>
                        <span className="text-[11px] text-muted-foreground mt-0.5">
                            Admin User • Student Affairs Office
                        </span>
                        <span className="text-[10px] text-blue-700 dark:text-blue-300 mt-1 font-medium">
                            Full review, approval, rejection, and rulebook access.
                        </span>
                    </div>
                </DropdownMenuItem>

                {/* Switch to Student President */}
                <DropdownMenuItem
                    onClick={() => handleSwitch('student')}
                    disabled={switching}
                    className={`flex items-start gap-2.5 rounded-lg p-2.5 cursor-pointer mt-1 ${role === 'student' ? 'bg-emerald-500/10 text-emerald-950 dark:text-emerald-200' : ''}`}
                >
                    <div className="p-1.5 rounded-md bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 shrink-0 mt-0.5">
                        <GraduationCap className="h-4 w-4" />
                    </div>
                    <div className="flex flex-col flex-1">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold">Student President User</span>
                            {role === 'student' && <UserCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />}
                        </div>
                        <span className="text-[11px] text-muted-foreground mt-0.5">
                            Student President • Organization Leader &amp; Applicant
                        </span>
                        <span className="text-[10px] text-emerald-700 dark:text-emerald-400 mt-1 font-medium">
                            Draft proposals, manage rosters &amp; events, resubmit.
                        </span>
                    </div>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
