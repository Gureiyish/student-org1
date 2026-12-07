import { Badge } from '@/components/ui/badge';
import type { ApplicationStatus } from '@/types/portal';
import { AlertTriangle, CheckCircle2, Clock, FileEdit, HelpCircle, XCircle } from 'lucide-react';

interface StatusBadgeProps {
    status: ApplicationStatus | string;
    className?: string;
    showIcon?: boolean;
}

export function StatusBadge({ status, className = '', showIcon = true }: StatusBadgeProps) {
    switch (status) {
        case 'approved':
            return (
                <Badge className={`bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25 border-emerald-500/30 font-medium ${className}`}>
                    {showIcon && <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />}
                    Approved
                </Badge>
            );
        case 'under_review':
            return (
                <Badge className={`bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/25 border-cyan-500/30 font-semibold ${className}`}>
                    {showIcon && <Clock className="mr-1.5 h-3.5 w-3.5 animate-spin text-cyan-600 dark:text-cyan-400" />}
                    Under Review
                </Badge>
            );
        case 'submitted':
            return (
                <Badge className={`bg-amber-500/15 text-amber-700 dark:text-amber-400 hover:bg-amber-500/25 border-amber-500/30 font-medium ${className}`}>
                    {showIcon && <Clock className="mr-1.5 h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />}
                    Submitted
                </Badge>
            );
        case 'revision_required':
            return (
                <Badge className={`bg-orange-500/15 text-orange-700 dark:text-orange-400 hover:bg-orange-500/25 border-orange-500/30 font-medium ${className}`}>
                    {showIcon && <AlertTriangle className="mr-1.5 h-3.5 w-3.5 text-orange-600 dark:text-orange-400 animate-pulse" />}
                    Revision Required
                </Badge>
            );
        case 'rejected':
            return (
                <Badge className={`bg-rose-500/15 text-rose-700 dark:text-rose-400 hover:bg-rose-500/25 border-rose-500/30 font-medium ${className}`}>
                    {showIcon && <XCircle className="mr-1.5 h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />}
                    Rejected
                </Badge>
            );
        case 'draft':
            return (
                <Badge className={`bg-slate-500/15 text-slate-700 dark:text-slate-400 hover:bg-slate-500/25 border-slate-500/30 font-medium ${className}`}>
                    {showIcon && <FileEdit className="mr-1.5 h-3.5 w-3.5 text-slate-500" />}
                    Draft
                </Badge>
            );
        default:
            return (
                <Badge variant="outline" className={className}>
                    {showIcon && <HelpCircle className="mr-1.5 h-3.5 w-3.5" />}
                    {status}
                </Badge>
            );
    }
}
