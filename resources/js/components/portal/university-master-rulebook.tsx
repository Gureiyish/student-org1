import { useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    BookOpen,
    Check,
    Copy,
    Search,
    ShieldCheck,
    X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface RulebookPolicy {
    code: string;
    chapter: string;
    title: string;
    description: string;
    criteria: string[];
    remedy: string;
}

export const OFFICIAL_RULEBOOK_POLICIES: RulebookPolicy[] = [
    {
        code: 'POL-108.5',
        chapter: 'Chapter 1: Administrative Review & Governance',
        title: 'Five (5) Business Day Administrative SLA',
        description:
            'The Student Affairs Office is obligated to evaluate and issue a formal determination (Under Review, Approved, or Revision Required with explicit itemized rationale) within five (5) business days of official submission.',
        criteria: [
            'Adjudication within 5 business days',
            'Specific actionable feedback required for all revision requests',
        ],
        remedy: 'Student Affairs administrator must issue determination before the SLA expiration window.',
    },
    {
        code: 'POL-201.1',
        chapter: 'Chapter 2: Membership & Leadership Criteria',
        title: 'Minimum Active Membership Threshold',
        description:
            'Every recognized student organization must maintain an active roster of at least ten (10) currently matriculated university students in good academic standing. At least four distinct executive roles (President, Vice President, Treasurer, Secretary) must be filled by enrolled students.',
        criteria: [
            'Minimum roster count >= 10 verified students',
            'All executive officers must maintain a minimum cumulative GPA of 2.5',
        ],
        remedy: 'Recruit additional eligible students and submit updated campus email addresses and Student ID numbers.',
    },
    {
        code: 'POL-304.2',
        chapter: 'Chapter 3: Faculty & Staff Sponsorship',
        title: 'Faculty Advisor Endorsement & Consent',
        description:
            'All student organizations must be sponsored by a full-time university faculty or exempt staff member. The advisor must electronically endorse the organization charter, agree to supervise fiscal accountability, and verify their campus department affiliation.',
        criteria: [
            'Advisor must hold full-time faculty or exempt professional staff status',
            'Completed digital verification form and signed acknowledgment of responsibility',
        ],
        remedy: 'Obtain an explicit written/digital affirmation from an eligible department faculty or administrative staff sponsor.',
    },
    {
        code: 'POL-402.1',
        chapter: 'Chapter 4: Constitution & Governance Bylaws',
        title: 'Mandatory Non-Discrimination Policy Clause',
        description:
            'The organization constitution must contain the verbatim university non-discrimination clause in Article III (Membership). No organization constitution will be approved without this exact language.',
        criteria: [
            'Verbatim University Non-Discrimination Statement included in bylaws',
            'Open democratic selection process for general membership',
        ],
        remedy: 'Incorporate the verbatim university non-discrimination clause into Article III of the constitution.',
    },
    {
        code: 'POL-405.3',
        chapter: 'Chapter 4: Constitution & Governance Bylaws',
        title: 'Financial Management & Dissolution Bylaws',
        description:
            'The constitution must articulate financial operating procedures, dues collection policies, and a dissolution clause detailing the liquidation and transfer of assets to the Student Activity Reserve Fund.',
        criteria: [
            'Two-signature authorization for disbursements over $100',
            'Clear asset distribution protocol in case of organization dissolution',
        ],
        remedy: 'Add clear financial oversight rules and mandatory dissolution provisions in the bylaws.',
    },
    {
        code: 'POL-501.0',
        chapter: 'Chapter 5: Programming & Activity Calendar',
        title: 'Semester Event Planning & Risk Assessment',
        description:
            'Proposals must include an initial planned event calendar detailing at least two (2) prospective campus or community engagements with target dates, venue safety requirements, and estimated operational budgets.',
        criteria: [
            'Minimum 2 proposed activities for the upcoming academic semester',
            'Identification of on-campus facility needs and preliminary budgets',
        ],
        remedy: 'Provide at least two planned activities with dates and budget projections in the application calendar.',
    },
];

const VERBATIM_CLAUSE =
    'Membership and participation shall be free from discrimination based on race, color, religion, national origin, ethnicity, sex, pregnancy, gender identity or expression, sexual orientation, disability, age, veteran status, or genetic information.';

interface UniversityMasterRulebookProps {
    onClose?: () => void;
    showCloseButton?: boolean;
    closeHref?: string;
    className?: string;
}

export function UniversityMasterRulebook({
    onClose,
    showCloseButton = true,
    closeHref = '/student/dashboard',
    className = '',
}: UniversityMasterRulebookProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [copied, setCopied] = useState(false);

    const handleCopyClause = async () => {
        try {
            await navigator.clipboard.writeText(`"${VERBATIM_CLAUSE}"`);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        } catch {
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        }
    };

    const filteredPolicies = OFFICIAL_RULEBOOK_POLICIES.filter((p) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
            p.code.toLowerCase().includes(q) ||
            p.chapter.toLowerCase().includes(q) ||
            p.title.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.remedy.toLowerCase().includes(q) ||
            p.criteria.some((c) => c.toLowerCase().includes(q))
        );
    });

    return (
        <div className={`rounded-2xl border border-border bg-card text-foreground p-6 shadow-xs sm:p-8 ${className}`}>
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 border border-indigo-100 dark:bg-indigo-950/60 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 shadow-2xs sm:h-12 sm:w-12">
                        <BookOpen className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                            University Master Rulebook
                        </h2>
                        <p className="text-xs text-muted-foreground sm:text-sm mt-0.5">
                            Student Affairs Official Guidelines for Student Organizations
                        </p>
                    </div>
                </div>

                {showCloseButton && (
                    onClose ? (
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close rulebook"
                            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    ) : (
                        <Button
                            asChild
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                            <Link href={closeHref} aria-label="Close rulebook">
                                <X className="h-5 w-5" />
                            </Link>
                        </Button>
                    )
                )}
            </div>

            {/* Mandatory Verbatim Clause Box */}
            <div className="mt-6 rounded-2xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/30 p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300 sm:text-sm">
                            MANDATORY VERBATIM CLAUSE (POL-402.1)
                        </span>
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleCopyClause}
                        className="h-8 shrink-0 self-start sm:self-auto gap-1.5 border-amber-300/80 dark:border-amber-800 bg-card px-3 text-xs font-semibold text-amber-900 dark:text-amber-300 shadow-2xs hover:bg-amber-50 dark:hover:bg-amber-950/50"
                    >
                        {copied ? (
                            <>
                                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span className="text-emerald-700 dark:text-emerald-400">Copied!</span>
                            </>
                        ) : (
                            <>
                                <Copy className="h-3.5 w-3.5 text-amber-800 dark:text-amber-400" />
                                <span>Copy Clause</span>
                            </>
                        )}
                    </Button>
                </div>

                <p className="mt-3 text-sm italic leading-relaxed text-foreground sm:text-base font-normal">
                    &ldquo;{VERBATIM_CLAUSE}&rdquo;
                </p>

                <p className="mt-3 text-xs text-amber-800 dark:text-amber-300 sm:text-sm font-medium">
                    Must be reproduced word-for-word in Article III of your organization constitution without alterations.
                </p>
            </div>

            {/* Search Bar */}
            <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-border bg-muted/40 px-4 py-2.5 transition-colors focus-within:border-blue-500 focus-within:bg-card focus-within:ring-2 focus-within:ring-blue-500/20">
                <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search policy codes (e.g. POL-201.1), chapters, or keywords..."
                    className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                {searchQuery && (
                    <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="text-xs text-muted-foreground hover:text-foreground"
                    >
                        Clear
                    </button>
                )}
            </div>

            {/* Rule Cards List */}
            <div className="mt-6 divide-y divide-border">
                {filteredPolicies.length === 0 ? (
                    <div className="py-12 text-center text-sm text-muted-foreground">
                        No policies match your search &ldquo;{searchQuery}&rdquo;.
                    </div>
                ) : (
                    filteredPolicies.map((policy, idx) => (
                        <div key={policy.code} className={idx === 0 ? 'pb-7' : 'py-7'}>
                            {/* Top Badge & Chapter */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100/90 dark:border-indigo-800 px-2.5 py-1 text-xs font-bold tracking-wide text-indigo-700 dark:text-indigo-300">
                                    {policy.code}
                                </span>
                                <span className="text-xs font-medium text-muted-foreground sm:text-sm">
                                    {policy.chapter}
                                </span>
                            </div>

                            {/* Title */}
                            <h3 className="mt-3 text-lg font-bold tracking-tight text-foreground sm:text-xl">
                                {policy.title}
                            </h3>

                            {/* Description */}
                            <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                                {policy.description}
                            </p>

                            {/* Compliance Criteria */}
                            <div className="mt-4">
                                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground sm:text-sm">
                                    <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    <span>Compliance Criteria:</span>
                                </div>
                                <ul className="mt-2 space-y-1.5 pl-5 text-xs leading-relaxed text-muted-foreground sm:text-sm list-disc">
                                    {policy.criteria.map((item, cIdx) => (
                                        <li key={cIdx}>{item}</li>
                                    ))}
                                </ul>
                            </div>

                            {/* Remedy if cited */}
                            <div className="mt-4 rounded-xl border border-border bg-muted/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                                <strong className="font-semibold text-foreground">Remedy if cited: </strong>
                                <span>{policy.remedy}</span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

