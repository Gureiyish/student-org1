import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';

interface ComplianceChecklistProps {
    compliance?: Record<string, { title: string; passed: boolean; details: string }>;
    title?: string;
    description?: string;
    className?: string;
    maxPreview?: number;
    showViewButton?: boolean;
}

export function ComplianceChecklist({
    compliance = {},
    title = 'Master Rulebook Compliance Check',
    description = 'Evaluated automatically against official university organization guidelines.',
    className = '',
    maxPreview,
    showViewButton = false,
}: ComplianceChecklistProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const entries = Object.entries(compliance);
    const total = entries.length;
    const passedCount = entries.filter(([_, item]) => item.passed).length;
    const allPassed = total > 0 && passedCount === total;

    const displayedEntries = maxPreview && maxPreview > 0 ? entries.slice(0, maxPreview) : entries;
    const hasMore = maxPreview && total > maxPreview;

    return (
        <>
            <Card className={`overflow-hidden border-border/70 ${className}`}>
                <CardHeader className="bg-muted/30 pb-4">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <div className={`p-1.5 rounded-lg ${allPassed ? 'bg-emerald-500/15 text-emerald-600' : 'bg-amber-500/15 text-amber-600'}`}>
                                <ShieldCheck className="h-5 w-5" />
                            </div>
                            <div>
                                <CardTitle className="text-base font-semibold">{title}</CardTitle>
                                <CardDescription className="text-xs">{description}</CardDescription>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <Badge variant={allPassed ? 'default' : 'secondary'} className={allPassed ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}>
                                {passedCount} / {total} Passed
                            </Badge>
                            {(showViewButton || maxPreview) && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="h-7 text-xs px-2.5"
                                    onClick={() => setModalOpen(true)}
                                >
                                    View
                                </Button>
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="divide-y divide-border/40 p-0">
                    {displayedEntries.map(([ruleCode, item]) => (
                        <div key={ruleCode} className="flex items-start justify-between gap-3 p-3.5 transition-colors hover:bg-muted/20">
                            <div className="flex items-start gap-3">
                                {item.passed ? (
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                                )}
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-mono font-semibold text-muted-foreground">{ruleCode}</span>
                                        <span className="text-sm font-medium text-foreground">{item.title}</span>
                                    </div>
                                    <p className="mt-0.5 text-xs text-muted-foreground">{item.details}</p>
                                </div>
                            </div>
                            <Badge
                                variant="outline"
                                className={`text-[11px] shrink-0 ${
                                    item.passed
                                        ? 'border-emerald-500/30 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10'
                                        : 'border-rose-500/30 text-rose-700 dark:text-rose-400 bg-rose-500/10'
                                }`}
                            >
                                {item.passed ? 'Compliant' : 'Non-Compliant'}
                            </Badge>
                        </div>
                    ))}

                    {hasMore && (
                        <div className="p-3 text-center bg-muted/10">
                            <button
                                type="button"
                                onClick={() => setModalOpen(true)}
                                className="text-xs font-medium text-primary hover:underline"
                            >
                                +{total - maxPreview!} more compliance checks — View all details
                            </button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Floating Modal Viewing All Details */}
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-hidden flex flex-col p-0">
                    <DialogHeader className="p-6 pb-4 border-b border-border/40">
                        <div className="flex items-center justify-between gap-3 pr-6">
                            <div className="flex items-center gap-2.5">
                                <div className={`p-2 rounded-xl ${allPassed ? 'bg-emerald-500/15 text-emerald-600' : 'bg-amber-500/15 text-amber-600'}`}>
                                    <ShieldCheck className="h-6 w-6" />
                                </div>
                                <div>
                                    <DialogTitle className="text-lg font-bold">{title}</DialogTitle>
                                    <DialogDescription className="text-xs mt-0.5">{description}</DialogDescription>
                                </div>
                            </div>
                            <Badge variant={allPassed ? 'default' : 'secondary'} className={allPassed ? 'bg-emerald-600 text-white' : ''}>
                                {passedCount} / {total} Passed
                            </Badge>
                        </div>
                    </DialogHeader>
                    <div className="overflow-y-auto divide-y divide-border/40 p-2 sm:p-4">
                        {entries.map(([ruleCode, item]) => (
                            <div key={ruleCode} className="flex items-start justify-between gap-4 p-3.5 rounded-lg hover:bg-muted/30 transition-colors">
                                <div className="flex items-start gap-3">
                                    {item.passed ? (
                                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                    ) : (
                                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                                    )}
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">{ruleCode}</span>
                                            <span className="text-sm font-semibold text-foreground">{item.title}</span>
                                        </div>
                                        <p className="text-xs text-muted-foreground leading-relaxed">{item.details}</p>
                                    </div>
                                </div>
                                <Badge
                                    variant="outline"
                                    className={`text-[11px] shrink-0 font-medium ${
                                        item.passed
                                            ? 'border-emerald-500/30 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10'
                                            : 'border-rose-500/30 text-rose-700 dark:text-rose-400 bg-rose-500/10'
                                    }`}
                                >
                                    {item.passed ? 'Compliant' : 'Non-Compliant'}
                                </Badge>
                            </div>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
