import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useAppearance } from '@/hooks/use-appearance';

export function ThemeToggle({ className = '' }: { className?: string }) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    const toggleTheme = () => {
        updateAppearance(isDark ? 'light' : 'dark');
    };

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={toggleTheme}
                    className={`h-9 w-9 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 transition-colors ${className}`}
                    aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                >
                    {isDark ? (
                        <Sun className="h-4 w-4 text-amber-400 transition-transform hover:rotate-45 duration-300" />
                    ) : (
                        <Moon className="h-4 w-4 text-slate-600 transition-transform hover:-rotate-12 duration-300" />
                    )}
                </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
                Switch to {isDark ? 'Light' : 'Dark'} Mode
            </TooltipContent>
        </Tooltip>
    );
}
