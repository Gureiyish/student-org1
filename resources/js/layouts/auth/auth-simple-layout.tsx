import { Link } from '@inertiajs/react';
import { BookOpen, Landmark, LogIn, School } from 'lucide-react';
import { login } from '@/routes';
import { ThemeToggle } from '@/components/theme-toggle';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
            <header className="sticky top-0 z-30 border-b border-border bg-background shadow-sm transition-colors duration-300">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <Link href="/" className="flex items-center gap-3 text-left transition-opacity hover:opacity-90">
                        <img
                            src="/images/smart-org-logo.png"
                            alt="Official SMART ORG Logo"
                            className="h-11 w-auto shrink-0 object-contain drop-shadow-sm"
                        />
                        <span>
                            <span className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
                                SMART ORG. <span className="hidden rounded border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground sm:inline-flex">Portal 2026-2027</span>
                            </span>
                            <span className="hidden text-xs font-medium text-muted-foreground sm:block">
                                Student Organization Creation, Renewal &amp; Chartering Service
                            </span>
                        </span>
                    </Link>
                    <nav className="flex items-center gap-2 sm:gap-3">
                        <ThemeToggle />
                        <Link href="/" className="hidden items-center gap-1.5 rounded-lg border border-border bg-muted px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-accent sm:inline-flex transition-colors">
                            <School className="h-3.5 w-3.5 text-amber-500" /> Welcome Guide
                        </Link>
                        <a href="/portal/rulebook" className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-accent transition-colors">
                            <BookOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" /><span className="hidden md:inline">Master</span> Rulebook
                        </a>
                        <Link href={login()} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-90 transition-opacity">
                            <LogIn className="h-3.5 w-3.5" /><span className="hidden sm:inline">Sign In</span>
                        </Link>
                    </nav>
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-xl flex-col justify-center px-4 py-8 sm:px-6 lg:max-w-2xl lg:py-12">
                <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
                    <Link href="/" className="hover:text-foreground transition-colors">← Back to Portal Overview</Link>
                    <Link href={login()} className="font-bold text-primary hover:underline">Sign In</Link>
                </div>

                <div className="mb-6 text-center">
                    <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-primary/40 bg-primary/10 shadow-md">
                        <img src="/images/smart-org-logo.png" alt="Official SMART ORG Logo" className="h-11 w-11 object-contain" />
                    </div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{title}</h1>
                    {description && <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{description}</p>}
                </div>

                <div className="w-full overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8 md:p-10 transition-colors duration-300">
                    {children}
                </div>
            </main>
        </div>
    );
}
