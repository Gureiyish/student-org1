import { Link } from '@inertiajs/react';
import { BookOpen, LogIn, School, UserPlus } from 'lucide-react';
import type { ReactNode } from 'react';
import { login, register } from '@/routes';
import { ThemeToggle } from '@/components/theme-toggle';

export default function SmartOrgAuthShell({
    title,
    description,
    children,
    mode,
}: {
    title: string;
    description: string;
    children: ReactNode;
    mode: 'login' | 'register';
}) {
    return (
        <div className="relative min-h-screen bg-background text-foreground transition-colors duration-300 overflow-x-hidden">
            {/* Subtle background brand glow and logo watermark */}
            <div className="pointer-events-none fixed -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-[oklch(0.78_0.17_200/0.06)] blur-3xl" />
            <div className="pointer-events-none fixed -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-[oklch(0.50_0.24_262/0.06)] blur-3xl" />
            <div
                className="pointer-events-none fixed inset-0 opacity-[0.03] dark:opacity-[0.05] bg-center bg-no-repeat bg-contain"
                style={{ backgroundImage: `url('/images/smart-org-logo.png')` }}
            />

            <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur shadow-xs transition-colors duration-300">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <Link href="/" className="flex items-center gap-3 text-left transition-opacity hover:opacity-90 group">
                        <img
                            src="/images/smart-org-logo.png"
                            alt="Official SMART ORG Logo"
                            className="h-10 w-10 shrink-0 object-contain drop-shadow transition-transform duration-200 group-hover:scale-105"
                        />
                        <div>
                            <span className="flex items-center gap-2 text-base sm:text-lg font-black tracking-tight text-foreground">
                                SMART ORG.{' '}
                                <span className="hidden rounded border border-border bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground sm:inline-flex">
                                    Portal 2026-2027
                                </span>
                            </span>
                            <span className="hidden text-[11px] font-medium text-muted-foreground sm:block">
                                Student Organization Creation, Renewal &amp; Chartering Service
                            </span>
                        </div>
                    </Link>

                    <nav className="flex items-center gap-2 sm:gap-3">
                        <ThemeToggle />
                    </nav>
                </div>
            </header>

            <main className="relative z-10 mx-auto flex w-full max-w-xl flex-col justify-center px-4 py-8 sm:px-6 lg:max-w-2xl lg:py-12">
                <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
                    <Link href="/" className="hover:text-foreground transition-colors font-medium">← Back to Portal Overview</Link>
                    {mode === 'register' ? (
                        <span>Already registered?{' '}
                            <Link href={login()} className="font-bold text-primary hover:underline">Sign In Instead</Link>
                        </span>
                    ) : (
                        <span>Need an account?{' '}
                            <Link href={register()} className="font-bold text-primary hover:underline">Create New Account</Link>
                        </span>
                    )}
                </div>

                <div className="mb-6 text-center">
                    <div className="relative mb-3 inline-flex items-center justify-center">
                        <div className="absolute inset-0 rounded-full bg-[oklch(0.78_0.17_200/0.25)] blur-lg" />
                        <div className="brand-glow-ring relative flex h-20 w-20 items-center justify-center rounded-full bg-[oklch(0.14_0.045_252)] p-2 shadow-xl ring-2 ring-[oklch(0.78_0.17_200)]/70">
                            <img
                                src="/images/smart-org-logo.png"
                                alt="Official SMART ORG Logo"
                                className="h-full w-full object-contain drop-shadow"
                            />
                        </div>
                    </div>
                    <div className="mb-1 text-[11px] font-black uppercase tracking-widest text-[oklch(0.82_0.18_84)]">
                        Where Legends Are Born
                    </div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{title}</h1>
                    <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
                </div>

                <div className="w-full overflow-hidden rounded-2xl border border-border/80 bg-card shadow-lg transition-colors duration-300">
                    {children}
                </div>
            </main>
        </div>
    );
}
