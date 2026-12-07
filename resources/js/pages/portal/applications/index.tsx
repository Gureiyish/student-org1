import { SlaBadge } from '@/components/portal/sla-badge';
import { StatusBadge } from '@/components/portal/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import type { OrganizationApplication, PortalDashboardStats } from '@/types/portal';
import { Head, Link, router } from '@inertiajs/react';
import {
    Calendar,
    Eye,
    Filter,
    FolderKanban,
    GraduationCap,
    PlusCircle,
    Search,
    Users,
} from 'lucide-react';
import { useState } from 'react';

interface IndexProps {
    applications: {
        data: OrganizationApplication[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        total: number;
    };
    filters: {
        status?: string;
        category?: string;
        type?: string;
        search?: string;
    };
    stats: PortalDashboardStats;
    isAdmin: boolean;
}

export default function ApplicationsIndex({
    applications,
    filters,
    stats,
    isAdmin,
}: IndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || 'all');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/portal/applications',
            { ...filters, search, status: selectedStatus === 'all' ? undefined : selectedStatus },
            { preserveState: true }
        );
    };

    const handleStatusFilter = (status: string) => {
        setSelectedStatus(status);
        router.get(
            '/portal/applications',
            { ...filters, status: status === 'all' ? undefined : status, search: search || undefined },
            { preserveState: true }
        );
    };

    const statusTabs = [
        { key: 'all', label: 'All', count: stats.totalApplications },
        { key: 'submitted', label: 'Submitted (Pending)', count: stats.pendingReviewCount },
        { key: 'under_review', label: 'Under Review', count: stats.underReviewCount },
        { key: 'revision_required', label: 'Revision Required', count: stats.revisionRequiredCount },
        { key: 'approved', label: 'Approved', count: stats.approvedCount },
        { key: 'rejected', label: 'Rejected', count: stats.rejectedCount },
    ];

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Organizations & Submissions', href: '/portal/applications' },
            ]}
        >
            <Head title="Organization Applications & Submissions" />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8 max-w-7xl mx-auto w-full">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                {isAdmin ? 'All Student Organization Submissions' : 'Organization Applications'}
                            </h1>
                            <Badge variant="secondary" className="font-mono text-xs">
                                {applications.total} Total
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                            {isAdmin
                                ? 'Administrative oversight and SLA compliance tracking for student organizations.'
                                : 'Draft, manage, and monitor your organization proposals and annual renewals.'}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button asChild className="bg-primary text-primary-foreground shadow-xs">
                            <Link href="/portal/applications/create">
                                <PlusCircle className="mr-2 h-4 w-4" />
                                New Proposal / Renewal
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Status Filter Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-border/50">
                    {statusTabs.map((tab) => {
                        const isActive = selectedStatus === tab.key;
                        return (
                            <button
                                key={tab.key}
                                onClick={() => handleStatusFilter(tab.key)}
                                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                                    isActive
                                        ? 'bg-primary text-primary-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                                        isActive ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground'
                                    }`}
                                >
                                    {tab.count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Search Bar */}
                <form onSubmit={handleSearch} className="flex gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by organization name, acronym, or advisor..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 text-sm"
                        />
                    </div>
                    <Button type="submit" variant="secondary" size="default">
                        Search
                    </Button>
                </form>

                {/* Applications List */}
                {applications.data.length === 0 ? (
                    <Card className="p-12 text-center border-dashed">
                        <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3 text-muted-foreground">
                            <FolderKanban className="h-6 w-6" />
                        </div>
                        <h3 className="text-base font-semibold">No Submissions Found</h3>
                        <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                            No organizations matching the current filter or search criteria were found.
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            className="mt-4"
                            onClick={() => {
                                setSearch('');
                                handleStatusFilter('all');
                            }}
                        >
                            Reset Filters
                        </Button>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {applications.data.map((app) => (
                            <Card key={app.id} className="transition-all hover:border-primary/40 hover:shadow-xs">
                                <CardContent className="p-5">
                                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                                        <div className="space-y-2 flex-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h2 className="text-base font-semibold text-foreground hover:text-primary transition-colors">
                                                    <Link href={`/portal/applications/${app.id}`}>{app.name}</Link>
                                                </h2>
                                                {app.acronym && (
                                                    <Badge variant="outline" className="font-mono text-xs">
                                                        {app.acronym}
                                                    </Badge>
                                                )}
                                                <StatusBadge status={app.status} />
                                                <Badge variant="secondary" className="capitalize text-xs">
                                                    {app.type}
                                                </Badge>
                                                <Badge variant="outline" className="capitalize text-xs text-muted-foreground">
                                                    {app.category}
                                                </Badge>
                                            </div>

                                            <p className="text-xs text-muted-foreground line-clamp-2">
                                                {app.description}
                                            </p>

                                            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1 flex-wrap">
                                                <span className="flex items-center gap-1">
                                                    <Users className="h-3.5 w-3.5 text-primary/70" />
                                                    {(app as any).active_members_count ?? app.members?.length ?? 0} active members
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <GraduationCap className="h-3.5 w-3.5 text-primary/70" />
                                                    Advisor: {app.faculty_advisor_name || 'Pending'}
                                                </span>
                                                {app.events && (
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="h-3.5 w-3.5 text-primary/70" />
                                                        {app.events.length} planned event{app.events.length > 1 ? 's' : ''}
                                                    </span>
                                                )}
                                                <SlaBadge deadlineAt={app.review_deadline_at} status={app.status} />
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            <Button asChild size="sm">
                                                <Link href={`/portal/applications/${app.id}`}>
                                                    <Eye className="mr-1.5 h-3.5 w-3.5" />
                                                    {isAdmin ? 'Review Application' : 'View Proposal'}
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
