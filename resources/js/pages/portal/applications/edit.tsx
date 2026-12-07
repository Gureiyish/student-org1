import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import type { MasterRule, OrganizationApplication, OrganizationEvent, OrganizationMember } from '@/types/portal';
import { Head, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    Calendar,
    CheckCircle2,
    FileCheck2,
    FileText,
    GraduationCap,
    Info,
    Plus,
    RotateCcw,
    Save,
    Send,
    ShieldCheck,
    Trash2,
    Users,
} from 'lucide-react';
import { useState } from 'react';

interface EditProps {
    application: OrganizationApplication;
    masterRules: MasterRule[];
    compliance: Record<string, { title: string; passed: boolean; details: string }>;
}

export default function ApplicationEdit({
    application,
    masterRules,
    compliance,
}: EditProps) {
    const latestReview = application.reviews?.[0];

    const { data, setData, put, processing, errors } = useForm({
        name: application.name || '',
        acronym: application.acronym || '',
        type: application.type || 'new',
        category: application.category || 'academic',
        description: application.description || '',
        mission_statement: application.mission_statement || '',
        faculty_advisor_name: application.faculty_advisor_name || '',
        faculty_advisor_email: application.faculty_advisor_email || '',
        faculty_advisor_department: application.faculty_advisor_department || '',
        faculty_advisor_confirmed: application.faculty_advisor_confirmed || false,
        constitution_bylaws: application.constitution_bylaws || '',
        has_non_discrimination_clause: application.has_non_discrimination_clause || false,
        members: application.members && application.members.length > 0
            ? application.members.map((m) => ({
                  full_name: m.full_name,
                  student_id: m.student_id,
                  email: m.email,
                  role: m.role,
                  is_active: m.is_active,
              }))
            : [],
        events: application.events && application.events.length > 0
            ? application.events.map((e) => ({
                  title: e.title,
                  description: e.description || '',
                  planned_date: e.planned_date,
                  venue: e.venue || '',
                  estimated_budget: e.estimated_budget || '0.00',
              }))
            : [],
        submit_action: 'submit',
    });

    const activeMemberCount = data.members.filter((m) => m.is_active).length;
    const hasRequiredMembers = activeMemberCount >= 10;

    const addMember = () => {
        setData('members', [
            ...data.members,
            {
                full_name: '',
                student_id: '',
                email: '',
                role: 'Member',
                is_active: true,
            },
        ]);
    };

    const removeMember = (index: number) => {
        setData(
            'members',
            data.members.filter((_, i) => i !== index)
        );
    };

    const updateMember = (index: number, field: keyof OrganizationMember, val: any) => {
        const updated = [...data.members];
        updated[index] = { ...updated[index], [field]: val };
        setData('members', updated);
    };

    const addEvent = () => {
        setData('events', [
            ...data.events,
            {
                title: '',
                description: '',
                planned_date: '',
                venue: '',
                estimated_budget: '0.00',
            },
        ]);
    };

    const removeEvent = (index: number) => {
        setData(
            'events',
            data.events.filter((_, i) => i !== index)
        );
    };

    const updateEvent = (index: number, field: keyof OrganizationEvent, val: any) => {
        const updated = [...data.events];
        updated[index] = { ...updated[index], [field]: val };
        setData('events', updated);
    };

    const handleSubmit = (action: 'draft' | 'submit') => {
        setData('submit_action', action);
        put(`/portal/applications/${application.id}`);
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Organizations', href: '/portal/applications' },
                { title: application.name, href: `/portal/applications/${application.id}` },
                { title: 'Edit & Resubmit', href: `/portal/applications/${application.id}/edit` },
            ]}
        >
            <Head title={`Edit ${application.name}`} />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8 max-w-7xl mx-auto w-full">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                                Edit Proposal: {application.name}
                            </h1>
                            <Badge variant="secondary" className="capitalize text-xs">
                                {application.status.replace('_', ' ')}
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                            Address feedback and update required documents before resubmitting for administrative review.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={processing}
                            onClick={() => handleSubmit('draft')}
                            className="text-xs"
                        >
                            <Save className="mr-1.5 h-3.5 w-3.5" />
                            Save Changes
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            disabled={processing}
                            onClick={() => handleSubmit('submit')}
                            className="bg-primary text-primary-foreground text-xs shadow-xs"
                        >
                            <Send className="mr-1.5 h-3.5 w-3.5" />
                            Resubmit for Administrative Review
                        </Button>
                    </div>
                </div>

                {/* Prominent Actionable Feedback Alert if revision_required */}
                {application.status === 'revision_required' && latestReview && (
                    <div className="rounded-xl border border-orange-500/50 bg-orange-500/10 p-5 space-y-2">
                        <div className="flex items-start gap-3">
                            <AlertTriangle className="h-5 w-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5 animate-pulse" />
                            <div className="space-y-1 flex-1">
                                <h2 className="text-sm font-bold text-orange-950 dark:text-orange-200">
                                    Actionable Feedback from Administrator ({latestReview.admin?.name || 'Student Affairs'}):
                                </h2>
                                <p className="text-xs text-orange-900/80 dark:text-orange-200/80">
                                    Your application was returned for revisions. You must resolve each item listed below before resubmitting:
                                </p>
                                <div className="mt-2 p-3.5 rounded-lg bg-background/90 border border-orange-500/30 text-xs font-mono whitespace-pre-line text-foreground">
                                    {latestReview.reasons}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Form Fields */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Section 1: Profile */}
                        <Card className="border-border/60">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold flex items-center gap-2">
                                    <FileText className="h-5 w-5 text-primary" />
                                    1. Organization Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid sm:grid-cols-3 gap-4">
                                    <div className="sm:col-span-2 space-y-1.5">
                                        <Label className="text-xs font-semibold">Organization Name *</Label>
                                        <Input
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className="text-xs"
                                        />
                                        {errors.name && <p className="text-xs text-rose-600">{errors.name}</p>}
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">Acronym</Label>
                                        <Input
                                            value={data.acronym}
                                            onChange={(e) => setData('acronym', e.target.value)}
                                            className="text-xs font-mono"
                                        />
                                    </div>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">Category *</Label>
                                        <Select
                                            value={data.category}
                                            onValueChange={(val) => setData('category', val)}
                                        >
                                            <SelectTrigger className="text-xs">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="academic">Academic & Professional</SelectItem>
                                                <SelectItem value="cultural">Cultural & International</SelectItem>
                                                <SelectItem value="service">Community Service & Advocacy</SelectItem>
                                                <SelectItem value="sports">Sports & Recreation</SelectItem>
                                                <SelectItem value="arts">Arts & Performance</SelectItem>
                                                <SelectItem value="special_interest">Special Interest</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">Submission Type</Label>
                                        <Select
                                            value={data.type}
                                            onValueChange={(val: 'new' | 'renewal') => setData('type', val)}
                                        >
                                            <SelectTrigger className="text-xs">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="new">New Organization Proposal</SelectItem>
                                                <SelectItem value="renewal">Annual Organization Renewal</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold">Description *</Label>
                                    <textarea
                                        rows={3}
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                                    />
                                    {errors.description && <p className="text-xs text-rose-600">{errors.description}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold">Mission Statement *</Label>
                                    <textarea
                                        rows={2}
                                        value={data.mission_statement}
                                        onChange={(e) => setData('mission_statement', e.target.value)}
                                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Section 2: Advisor */}
                        <Card className="border-border/60">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold flex items-center gap-2">
                                    <GraduationCap className="h-5 w-5 text-primary" />
                                    2. Faculty Advisor Consent (RULE-ADV-01)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">Faculty Advisor Name *</Label>
                                        <Input
                                            value={data.faculty_advisor_name}
                                            onChange={(e) => setData('faculty_advisor_name', e.target.value)}
                                            className="text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">Department *</Label>
                                        <Input
                                            value={data.faculty_advisor_department}
                                            onChange={(e) => setData('faculty_advisor_department', e.target.value)}
                                            className="text-xs"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold">Advisor Email *</Label>
                                    <Input
                                        type="email"
                                        value={data.faculty_advisor_email}
                                        onChange={(e) => setData('faculty_advisor_email', e.target.value)}
                                        className="text-xs"
                                    />
                                </div>

                                <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-muted/40 border border-border/50">
                                    <Checkbox
                                        id="advisor_confirmed_edit"
                                        checked={data.faculty_advisor_confirmed}
                                        onCheckedChange={(checked) => setData('faculty_advisor_confirmed', !!checked)}
                                        className="mt-0.5"
                                    />
                                    <label
                                        htmlFor="advisor_confirmed_edit"
                                        className="text-xs font-medium text-foreground cursor-pointer"
                                    >
                                        Faculty advisor consent reaffirmed and confirmed. *
                                    </label>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Section 3: Member Roster */}
                        <Card className="border-border/60">
                            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3">
                                <div>
                                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                                        <Users className="h-5 w-5 text-primary" />
                                        3. Active Member Roster (RULE-MEM-01)
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        Minimum 10 active student members with valid student IDs required
                                    </CardDescription>
                                </div>
                                <Badge
                                    className={
                                        hasRequiredMembers
                                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30 animate-pulse'
                                    }
                                >
                                    {activeMemberCount} / 10 Active Members ({hasRequiredMembers ? 'Quota Met' : 'Add More'})
                                </Badge>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {errors.members && (
                                    <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-400">
                                        {errors.members}
                                    </div>
                                )}

                                <div className="space-y-2.5">
                                    {data.members.map((member, idx) => (
                                        <div
                                            key={idx}
                                            className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-lg border border-border/40 bg-muted/20"
                                        >
                                            <div className="col-span-12 sm:col-span-4">
                                                <Input
                                                    placeholder="Full Name *"
                                                    value={member.full_name}
                                                    onChange={(e) => updateMember(idx, 'full_name', e.target.value)}
                                                    className="text-xs h-8"
                                                />
                                            </div>
                                            <div className="col-span-6 sm:col-span-2">
                                                <Input
                                                    placeholder="Student ID *"
                                                    value={member.student_id}
                                                    onChange={(e) => updateMember(idx, 'student_id', e.target.value)}
                                                    className="text-xs h-8 font-mono"
                                                />
                                            </div>
                                            <div className="col-span-6 sm:col-span-3">
                                                <Input
                                                    placeholder="Email *"
                                                    value={member.email}
                                                    onChange={(e) => updateMember(idx, 'email', e.target.value)}
                                                    className="text-xs h-8"
                                                />
                                            </div>
                                            <div className="col-span-10 sm:col-span-2">
                                                <Input
                                                    placeholder="Role"
                                                    value={member.role}
                                                    onChange={(e) => updateMember(idx, 'role', e.target.value)}
                                                    className="text-xs h-8"
                                                />
                                            </div>
                                            <div className="col-span-2 sm:col-span-1 flex justify-end">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => removeMember(idx)}
                                                    disabled={data.members.length <= 1}
                                                    className="h-8 w-8 text-rose-600 hover:bg-rose-500/10"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={addMember}
                                    className="w-full text-xs border-dashed gap-1.5"
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                    Add Another Student to Roster
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Section 4: Constitution & Bylaws */}
                        <Card className="border-border/60">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold flex items-center gap-2">
                                    <ShieldCheck className="h-5 w-5 text-primary" />
                                    4. Constitution & Bylaws (RULE-BYLAW-01)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold">Bylaws Content *</Label>
                                    <textarea
                                        rows={8}
                                        value={data.constitution_bylaws}
                                        onChange={(e) => setData('constitution_bylaws', e.target.value)}
                                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs font-mono shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring leading-relaxed"
                                    />
                                    {errors.constitution_bylaws && (
                                        <p className="text-xs text-rose-600">{errors.constitution_bylaws}</p>
                                    )}
                                </div>

                                <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-blue-500/10 border border-blue-500/30">
                                    <Checkbox
                                        id="non_discrimination_edit"
                                        checked={data.has_non_discrimination_clause}
                                        onCheckedChange={(checked) => setData('has_non_discrimination_clause', !!checked)}
                                        className="mt-0.5"
                                    />
                                    <label
                                        htmlFor="non_discrimination_edit"
                                        className="text-xs font-semibold text-blue-950 dark:text-blue-200 cursor-pointer"
                                    >
                                        Affirm Institutional Non-Discrimination Policy (Mandatory) *
                                    </label>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Section 5: Events */}
                        <Card className="border-border/60">
                            <CardHeader className="flex flex-row items-center justify-between pb-3">
                                <CardTitle className="text-base font-semibold flex items-center gap-2">
                                    <Calendar className="h-5 w-5 text-primary" />
                                    5. Event Calendar (RULE-EVT-01)
                                </CardTitle>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={addEvent}
                                    className="text-xs gap-1"
                                >
                                    <Plus className="h-3.5 w-3.5" /> Add Event
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {data.events.map((evt, idx) => (
                                    <div key={idx} className="p-3 rounded-lg border border-border/50 bg-muted/20 space-y-2.5">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-foreground">Event #{idx + 1}</span>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => removeEvent(idx)}
                                                disabled={data.events.length <= 1}
                                                className="h-7 w-7 text-rose-600 hover:bg-rose-500/10"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                        <div className="grid sm:grid-cols-2 gap-3">
                                            <div className="space-y-1">
                                                <Label className="text-[11px] font-medium">Event Title *</Label>
                                                <Input
                                                    value={evt.title}
                                                    onChange={(e) => updateEvent(idx, 'title', e.target.value)}
                                                    className="text-xs h-8"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] font-medium">Planned Date *</Label>
                                                <Input
                                                    type="date"
                                                    value={evt.planned_date}
                                                    onChange={(e) => updateEvent(idx, 'planned_date', e.target.value)}
                                                    className="text-xs h-8"
                                                />
                                            </div>
                                        </div>
                                        <div className="grid sm:grid-cols-2 gap-3">
                                            <div className="space-y-1">
                                                <Label className="text-[11px] font-medium">Venue</Label>
                                                <Input
                                                    value={evt.venue || ''}
                                                    onChange={(e) => updateEvent(idx, 'venue', e.target.value)}
                                                    className="text-xs h-8"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[11px] font-medium">Estimated Budget ($)</Label>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    value={evt.estimated_budget}
                                                    onChange={(e) => updateEvent(idx, 'estimated_budget', e.target.value)}
                                                    className="text-xs h-8"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Sticky Column */}
                    <div className="space-y-4">
                        <Card className="border-border/60 sticky top-20">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-semibold">Resubmission Checklist</CardTitle>
                                <CardDescription className="text-xs">
                                    All items must be compliant before resubmission
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 text-xs">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between p-2 rounded-lg bg-muted/40">
                                        <span>Roster (≥ 10 Active Members)</span>
                                        <Badge variant={hasRequiredMembers ? 'default' : 'destructive'} className="text-[10px]">
                                            {activeMemberCount} / 10
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between p-2 rounded-lg bg-muted/40">
                                        <span>Advisor Consent Confirmed</span>
                                        <Badge variant={data.faculty_advisor_confirmed ? 'default' : 'destructive'} className="text-[10px]">
                                            {data.faculty_advisor_confirmed ? 'Confirmed' : 'Pending'}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between p-2 rounded-lg bg-muted/40">
                                        <span>Non-Discrimination Policy</span>
                                        <Badge variant={data.has_non_discrimination_clause ? 'default' : 'destructive'} className="text-[10px]">
                                            {data.has_non_discrimination_clause ? 'Affirmed' : 'Missing'}
                                        </Badge>
                                    </div>
                                </div>

                                <div className="pt-2 flex flex-col gap-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        disabled={processing}
                                        onClick={() => handleSubmit('submit')}
                                        className="w-full bg-primary text-primary-foreground text-xs"
                                    >
                                        <Send className="mr-1.5 h-3.5 w-3.5" />
                                        Resubmit for Review
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        disabled={processing}
                                        onClick={() => handleSubmit('draft')}
                                        className="w-full text-xs"
                                    >
                                        <Save className="mr-1.5 h-3.5 w-3.5" />
                                        Save Changes
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
