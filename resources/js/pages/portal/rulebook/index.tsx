import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { UniversityMasterRulebook } from '@/components/portal/university-master-rulebook';
import type { MasterRule } from '@/types/portal';

interface RulebookProps {
    rules?: MasterRule[];
    isAdmin: boolean;
}

export default function MasterRulebookIndex({ isAdmin }: RulebookProps) {
    const dashboardHref = isAdmin ? '/admin/dashboard' : '/student/dashboard';

    return (
        <AppLayout
            breadcrumbs={[
                { title: isAdmin ? 'Admin Dashboard' : 'Student Dashboard', href: dashboardHref },
                { title: 'Master Rulebook', href: '/portal/rulebook' },
            ]}
        >
            <Head title="University Master Rulebook - Student Affairs Official Guidelines" />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8">
                <UniversityMasterRulebook
                    closeHref={dashboardHref}
                    showCloseButton={true}
                />
            </div>
        </AppLayout>
    );
}
