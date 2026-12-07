import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    LockKeyhole,
    Star,
} from 'lucide-react';
import { dashboard, login } from '@/routes';
import { ThemeToggle } from '@/components/theme-toggle';

const milestones = [
    ['1', 'POL-201.1', 'Active Roster & Officers', 'Assemble at least 10 matriculated students and assign President, Vice President, Treasurer, and Secretary.'],
    ['2', 'POL-304.2', 'Faculty Advisor Consent', 'Obtain electronic consent and department endorsement from a full-time university faculty or exempt staff member.'],
    ['3', 'POL-402.1', 'Constitution & Bylaws', 'Draft organizational bylaws including the mandatory verbatim non-discrimination policy in Article III.'],
    ['4', '5-Day SLA', 'Official Charter Decision', 'Student Affairs adjudicates the proposal within 5 business days, issuing charter certification or revision requests.'],
];

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Student Organization Portal" />
            <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
                {/* ── Sticky Header ──────────────────────────────────────────── */}
                <header className="sticky top-0 z-20 border-b border-border bg-background/95 shadow-xs backdrop-blur transition-colors duration-300">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-3.5">
                        <Link href="/" className="flex min-w-0 items-center gap-3">
                            <img
                                src="/images/smart-org-logo.png"
                                alt="Official SMART ORG Logo"
                                className="h-12 w-auto shrink-0 object-contain drop-shadow-sm transition-transform duration-200 hover:scale-105"
                            />
                            <span className="min-w-0">
                                <span className="flex flex-wrap items-center gap-2 text-xl font-bold tracking-tight text-foreground">
                                    SMART ORG.{' '}
                                    <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                                        Portal 2026-2027
                                    </span>
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    Student Organization Creation, Renewal &amp; Chartering Service
                                </span>
                            </span>
                        </Link>
                        <nav className="flex items-center gap-3">
                            <ThemeToggle />
                            <Link
                                href={auth.user ? dashboard() : login()}
                                className="shining-glass-btn hidden sm:inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-bold text-primary-foreground shadow-xs hover:opacity-95 transition-all"
                            >
                                <LockKeyhole className="h-4 w-4" />
                                {auth.user ? 'Open Dashboard' : 'Sign In'}
                            </Link>
                        </nav>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl space-y-10 px-6 py-8">

                    {/* ── Hero Section: Logo as background ───────────────────── */}
                    <section
                        id="overview"
                        className="relative overflow-hidden rounded-3xl border border-border shadow-xl"
                        aria-label="Portal overview"
                    >
                        {/* Background: actual logo image */}
                        <div
                            className="absolute inset-0"
                            aria-hidden="true"
                            style={{
                                backgroundImage: 'url(/images/smart-org-logo.png)',
                                backgroundSize: 'contain',
                                backgroundPosition: 'center',
                                backgroundRepeat: 'no-repeat',
                            }}
                        />
                        {/* Brand navy overlay for readability */}
                        <div className="brand-hero-overlay absolute inset-0" aria-hidden="true" />

                        {/* Decorative gold stars */}
                        {[...Array(8)].map((_, i) => (
                            <Star
                                key={i}
                                className="brand-star-twinkle absolute fill-[oklch(0.82_0.18_84)] text-[oklch(0.82_0.18_84)] opacity-60"
                                style={{
                                    width: i % 2 === 0 ? 10 : 7,
                                    height: i % 2 === 0 ? 10 : 7,
                                    top: `${[10, 20, 75, 85, 15, 65, 40, 90][i]}%`,
                                    left: `${[5, 88, 3, 92, 45, 80, 60, 20][i]}%`,
                                    animationDelay: `${i * 0.4}s`,
                                }}
                                aria-hidden="true"
                            />
                        ))}

                        {/* Content */}
                        <div className="brand-fade-in relative z-10 flex flex-col gap-10 p-8 md:p-12 lg:flex-row lg:items-center lg:justify-between">
                            <div className="max-w-3xl">
                                {/* Eyebrow */}
                                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[oklch(0.80_0.17_200)]/40 bg-[oklch(0.80_0.17_200)]/10 px-4 py-1.5 text-xs font-semibold text-[oklch(0.80_0.17_200)]">
                                    <img src="/images/smart-org-logo.png" alt="" className="h-4 w-auto object-contain" />
                                    Office of the Dean of Student Affairs • AY 2026-2027
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                                    {/* Logo hero badge with glow */}
                                    <div className="relative shrink-0">
                                        <div className="brand-glow-ring absolute -inset-4 rounded-3xl opacity-50" />
                                        <div className="absolute -inset-2 rounded-3xl bg-[oklch(0.70_0.18_200_/_0.20)] blur-xl" />
                                        <img
                                            src="/images/smart-org-logo.png"
                                            alt="Official SMART ORG Logo"
                                            className="relative h-28 sm:h-36 w-auto object-contain drop-shadow-2xl"
                                        />
                                    </div>

                                    <div>
                                        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white md:text-5xl">
                                            Welcome to the{' '}
                                            <span className="text-[oklch(0.80_0.17_200)]">
                                                Student Organization Portal
                                            </span>
                                        </h1>
                                        <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/75 md:text-lg">
                                            The official university gateway for students to charter new organizations, complete annual
                                            re-registrations, and collaborate with Student Affairs administrators under university
                                            governance standards.
                                        </p>
                                        <p className="mt-2 text-xs italic tracking-widest text-[oklch(0.82_0.18_84)] uppercase">
                                            Where Legends Are Born
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                    <Link
                                        href={login()}
                                        className="shining-glass-btn inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-lg hover:opacity-95 transition-all"
                                    >
                                        <LockKeyhole className="h-5 w-5" /> Sign In to Portal <ArrowRight className="h-5 w-5" />
                                    </Link>
                                </div>
                            </div>

                            {/* SLA Info Card */}
                            <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/10 p-6 shadow-xs backdrop-blur-sm">
                                <div className="flex items-center justify-between border-b border-white/10 pb-4 text-sm font-bold text-[oklch(0.80_0.17_200)]">
                                    <span className="inline-flex items-center gap-2">
                                        <span className="h-2.5 w-2.5 rounded-full bg-[oklch(0.80_0.17_200)]" /> 5-DAY REVIEW SLA
                                    </span>
                                    <span className="rounded-md border border-[oklch(0.72_0.17_160)]/40 bg-[oklch(0.72_0.17_160)]/20 px-2 py-0.5 text-xs font-semibold text-[oklch(0.72_0.17_160)]">
                                        ACTIVE GUARANTEE
                                    </span>
                                </div>
                                <dl className="space-y-3 pt-4 text-sm">
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-white/60">Chartering Window:</dt>
                                        <dd className="font-bold text-white">Fall 2026 (Open)</dd>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-white/60">Roster Minimum:</dt>
                                        <dd className="font-bold text-white">≥ 10 Enrolled Students</dd>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-white/60">Advisor Required:</dt>
                                        <dd className="font-bold text-white">Faculty / Exempt Staff</dd>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-white/60">Policy Bylaws:</dt>
                                        <dd className="font-bold text-white">POL-402.1 Compliance</dd>
                                    </div>
                                </dl>
                            </div>
                        </div>
                    </section>

                    {/* ── Roadmap Section ────────────────────────────────────── */}
                    <section id="roadmap" className="rounded-2xl border border-border bg-card p-7 shadow-xs md:p-9 transition-colors duration-300">
                        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-center">
                            <div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <h2 className="text-xl font-bold text-foreground">The 4-Step University Chartering Roadmap</h2>
                                    <span className="rounded bg-muted px-2 py-0.5 text-xs font-mono font-medium text-muted-foreground">
                                        POL-101.4 Standard
                                    </span>
                                </div>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Every prospective student organization follows this four-milestone chartering lifecycle.
                                </p>
                            </div>
                        </div>
                        <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                            {milestones.map(([number, code, title, description]) => (
                                <article key={number} className="rounded-xl border border-border bg-muted/40 p-5 transition-all hover:border-primary/40 hover:shadow-sm">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-bold text-primary-foreground text-sm">
                                            {number}
                                        </span>
                                        <span className="rounded border border-primary/20 bg-primary/10 px-2 py-0.5 text-[11px] font-mono font-semibold text-primary">
                                            {code}
                                        </span>
                                    </div>
                                    <h3 className="mt-4 font-bold text-foreground">{title}</h3>
                                    <p className="mt-2 text-xs leading-5 text-muted-foreground">{description}</p>
                                </article>
                            ))}
                        </div>
                    </section>
                </main>
            </div>
        </>
    );
}
