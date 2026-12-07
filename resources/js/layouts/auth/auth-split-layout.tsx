import { Link, usePage } from '@inertiajs/react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;

    return (
        <div className="relative grid h-dvh flex-col items-center justify-center px-8 sm:px-0 lg:max-w-none lg:grid-cols-2 lg:px-0">
            {/* Left branding panel — logo-derived deep navy */}
            <div className="brand-navy-panel relative hidden h-full flex-col p-10 text-white lg:flex dark:border-r border-r border-white/10">
                {/* Decorative star dots */}
                <div className="absolute inset-0 overflow-hidden">
                    {[...Array(12)].map((_, i) => (
                        <span
                            key={i}
                            className="brand-star-twinkle absolute rounded-full bg-[oklch(0.84_0.18_84)]"
                            style={{
                                width: i % 3 === 0 ? '3px' : '2px',
                                height: i % 3 === 0 ? '3px' : '2px',
                                top: `${[8, 15, 28, 42, 55, 68, 75, 83, 12, 35, 60, 88][i]}%`,
                                left: `${[12, 75, 33, 88, 18, 62, 42, 22, 55, 78, 8, 48][i]}%`,
                                animationDelay: `${i * 0.3}s`,
                            }}
                        />
                    ))}
                </div>

                {/* Logo + App name */}
                <Link
                    href={home()}
                    className="relative z-20 flex items-center gap-3 text-lg font-bold"
                >
                    <img
                        src="/images/smart-org-logo.png"
                        alt="Official SMART ORG Logo"
                        className="h-10 w-auto object-contain drop-shadow-md transition-transform duration-200 hover:scale-105"
                    />
                    <span className="tracking-tight">
                        <span className="block font-extrabold text-white">SMART ORG.</span>
                        <span className="block text-xs font-medium text-[oklch(0.80_0.17_200)]">Student Portal 2026-2027</span>
                    </span>
                </Link>

                {/* Centre hero — logo with glow */}
                <div className="relative z-20 flex flex-1 flex-col items-center justify-center gap-8 text-center">
                    <div className="relative">
                        <div className="brand-glow-ring absolute -inset-6 rounded-full opacity-60" />
                        <div className="absolute -inset-4 rounded-full bg-[oklch(0.70_0.18_200_/_0.15)] blur-2xl" />
                        <img
                            src="/images/smart-org-logo.png"
                            alt="Official SMART ORG Logo"
                            className="relative h-44 w-auto object-contain drop-shadow-2xl"
                        />
                    </div>

                    <div className="brand-fade-in space-y-2">
                        <p className="text-3xl font-black tracking-tight text-white">
                            Smart Organization
                        </p>
                        <p className="text-sm font-medium text-[oklch(0.80_0.17_200)]">
                            Student Portal · AY 2026–2027
                        </p>
                        <p className="mt-1 text-xs text-white/50 italic tracking-widest uppercase">
                            Where Legends Are Born
                        </p>
                    </div>
                </div>

                {/* Bottom tagline */}
                <div className="relative z-20 text-xs text-white/40">
                    Office of the Dean of Student Affairs
                </div>
            </div>

            {/* Right form panel */}
            <div className="w-full lg:p-8">
                <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
                    {/* Mobile logo */}
                    <Link
                        href={home()}
                        className="relative z-20 flex items-center justify-center gap-3 lg:hidden"
                    >
                        <img
                            src="/images/smart-org-logo.png"
                            alt="Official SMART ORG Logo"
                            className="h-14 w-auto object-contain drop-shadow-md"
                        />
                    </Link>
                    <div className="flex flex-col items-start gap-2 text-left sm:items-center sm:text-center">
                        <h1 className="text-xl font-medium">{title}</h1>
                        <p className="text-muted-foreground text-sm text-balance">
                            {description}
                        </p>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
