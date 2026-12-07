import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { home } from '@/routes';

export default function AuthCardLayout({
    children,
    title,
    description,
}: PropsWithChildren<{
    name?: string;
    title?: string;
    description?: string;
}>) {
    return (
        <div className="bg-background flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10 transition-colors duration-300 relative overflow-hidden">
            {/* Subtle background glow */}
            <div className="pointer-events-none absolute -top-40 -left-40 h-96 w-96 rounded-full bg-[oklch(0.78_0.17_200/0.05)] blur-3xl" />
            <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-[oklch(0.50_0.24_262/0.05)] blur-3xl" />

            <div className="flex w-full max-w-xl flex-col gap-6 relative z-10">
                <Link
                    href={home()}
                    className="flex items-center gap-3 self-center text-left group"
                >
                    <img
                        src="/images/smart-org-logo.png"
                        alt="Official SMART ORG Logo"
                        className="h-14 w-auto shrink-0 object-contain drop-shadow transition-transform group-hover:scale-105"
                    />
                    <div className="flex flex-col">
                        <span className="text-xl font-black tracking-tight text-foreground">
                            SMART ORGANIZATION
                        </span>
                        <span className="text-[10px] font-bold tracking-widest text-[oklch(0.82_0.18_84)] uppercase">
                            Where Legends Are Born
                        </span>
                    </div>
                </Link>

                <Card className="rounded-2xl border border-border bg-card shadow-xl transition-colors duration-300">
                    <CardHeader className="px-8 pt-8 pb-0 text-center">
                        <CardTitle className="text-2xl font-extrabold">{title}</CardTitle>
                        <CardDescription className="text-muted-foreground">{description}</CardDescription>
                    </CardHeader>
                    <CardContent className="px-8 py-8">
                        {children}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
