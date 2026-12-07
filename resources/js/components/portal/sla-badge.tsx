import { Badge } from '@/components/ui/badge';
import { AlertCircle, CalendarClock, CheckCircle2 } from 'lucide-react';

interface SlaBadgeProps {
    deadlineAt: string | null;
    status: string;
    className?: string;
}

export function SlaBadge({ deadlineAt, status, className = '' }: SlaBadgeProps) {
    if (status === 'approved' || status === 'rejected') {
        return (
            <Badge variant="outline" className={`text-xs text-muted-foreground border-border/50 ${className}`}>
                <CheckCircle2 className="mr-1 h-3 w-3 text-emerald-500" />
                Review Completed
            </Badge>
        );
    }

    if (!deadlineAt || status === 'draft') {
        return (
            <Badge variant="outline" className={`text-xs text-muted-foreground border-dashed ${className}`}>
                5-Day SLA On Submit
            </Badge>
        );
    }

    const deadline = new Date(deadlineAt);
    const now = new Date();
    const diffMs = deadline.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        const overdueDays = Math.abs(diffDays);
        return (
            <Badge className={`bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30 text-xs animate-pulse font-medium ${className}`}>
                <AlertCircle className="mr-1 h-3 w-3 text-red-600" />
                SLA Overdue ({overdueDays}d past 5d SLA)
            </Badge>
        );
    }

    if (diffDays <= 2) {
        return (
            <Badge className={`bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 text-xs font-medium ${className}`}>
                <CalendarClock className="mr-1 h-3 w-3 text-amber-600 animate-pulse" />
                {diffDays === 0 ? 'Review due today' : `Review due in ${diffDays} day${diffDays > 1 ? 's' : ''}`}
            </Badge>
        );
    }

    return (
        <Badge variant="secondary" className={`text-xs text-muted-foreground border-border/60 ${className}`}>
            <CalendarClock className="mr-1 h-3 w-3 text-primary/70" />
            Review due in {diffDays} days
        </Badge>
    );
}
