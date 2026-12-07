import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
    <div className="flex items-center gap-3 text-left w-full group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0">
            <div className="flex aspect-square size-10 shrink-0 items-center justify-center rounded-xl p-0.5 overflow-visible group-data-[collapsible=icon]:size-8.5">
                <img
                    src="/images/smart-org-logo.png"
                    alt="Official SMART ORG Logo"
                    className="size-full object-contain drop-shadow-sm transition-transform duration-200 group-hover/menu-button:scale-105"
                />
            </div>
            <div className="grid flex-1 text-left leading-tight transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-data-[collapsible=icon]:hidden">
                <span className="truncate font-black text-[15px] tracking-tight text-white drop-shadow-xs">
                    SMART ORG.
                </span>
                <span className="truncate text-[11px] font-bold tracking-wide text-cyan-400">
                    Portal 2026-2027
                </span>
            </div>
        </div>
    );
}
