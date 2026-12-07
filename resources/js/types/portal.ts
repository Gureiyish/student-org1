import type { User } from './auth';

export type MasterRule = {
    id: number;
    code: string;
    category: string;
    title: string;
    description: string;
    requirement_key: string;
    threshold_value: string | null;
    is_mandatory: boolean;
    display_order: number;
};

export type OrganizationMember = {
    id?: number;
    organization_application_id?: number;
    full_name: string;
    student_id: string;
    email: string;
    role: string;
    is_active: boolean;
};

export type OrganizationEvent = {
    id?: number;
    organization_application_id?: number;
    title: string;
    description: string | null;
    planned_date: string;
    venue: string | null;
    estimated_budget: number | string;
};

export type ApplicationReview = {
    id: number;
    organization_application_id: number;
    application?: OrganizationApplication;
    admin_id: number;
    admin?: User;
    action: 'start_review' | 'request_revision' | 'approve' | 'reject';
    from_status: string;
    to_status: string;
    reasons: string | null;
    checklist_results?: Record<string, { title: string; passed: boolean; details: string }> | null;
    created_at: string;
};

export type ApplicationStatus =
    | 'draft'
    | 'submitted'
    | 'under_review'
    | 'revision_required'
    | 'approved'
    | 'rejected';

export type OrganizationApplication = {
    id: number;
    user_id: number;
    user?: User;
    name: string;
    acronym: string | null;
    type: 'new' | 'renewal';
    category: string;
    description: string;
    mission_statement: string;
    status: ApplicationStatus;
    faculty_advisor_name: string | null;
    faculty_advisor_email: string | null;
    faculty_advisor_department: string | null;
    faculty_advisor_confirmed: boolean;
    constitution_bylaws: string | null;
    has_non_discrimination_clause: boolean;
    submitted_at: string | null;
    review_deadline_at: string | null;
    reviewed_at: string | null;
    reviewer_id: number | null;
    reviewer?: User | null;
    members?: OrganizationMember[];
    events?: OrganizationEvent[];
    reviews?: ApplicationReview[];
    compliance?: Record<string, { title: string; passed: boolean; details: string }>;
    created_at: string;
    updated_at: string;
};

export type PortalDashboardStats = {
    totalApplications: number;
    pendingReviewCount: number;
    underReviewCount: number;
    approvedCount: number;
    revisionRequiredCount: number;
    rejectedCount: number;
    slaUrgentCount: number;
};
