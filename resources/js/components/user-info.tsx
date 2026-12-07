import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import type { User } from '@/types';

export function UserInfo({
    user,
    showEmail = false,
}: {
    user: User;
    showEmail?: boolean;
}) {
    const getInitials = useInitials();

    return (
        <div className="flex items-center gap-2.5 w-full group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0">
            <Avatar className="size-9 shrink-0 overflow-hidden rounded-full ring-2 ring-cyan-400/40">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="rounded-full bg-cyan-950/80 font-bold text-xs text-cyan-300 border border-cyan-400/20">
                    {getInitials(user.name)}
                </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold text-[14.5px] text-slate-100">{user.name}</span>
                {showEmail && (
                    <span className="text-slate-400 truncate text-xs mt-0.5">
                        {user.email}
                    </span>
                )}
            </div>
        </div>
    );
}
