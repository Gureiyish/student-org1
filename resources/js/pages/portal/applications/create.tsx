import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import type { MasterRule, OrganizationEvent, OrganizationMember } from '@/types/portal';
import { Head, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    Calendar,
    CheckCircle2,
    FileCheck2,
    FileText,
    GraduationCap,
    Info,
    Plus,
    PlusCircle,
    Save,
    Send,
    ShieldCheck,
    Trash2,
    Users,
} from 'lucide-react';
import { useState } from 'react';

interface CreateProps {
    masterRules: MasterRule[];
}

export default function ApplicationCreate({ masterRules }: CreateProps) {
    const { auth } = usePage<any>().props;
    const currentUser = auth?.user;

    const initialMembers: OrganizationMember[] = [
        {
            full_name: currentUser?.name || 'Student Leader',
            student_id: 'STU-10291',
            email: currentUser?.email || 'student@university.edu',
            role: 'President',
            is_active: true,
        },
        { full_name: 'Elena Rostova', student_id: 'STU-10292', email: 'erostova@university.edu', role: 'Vice President', is_active: true },
        { full_name: 'Kenji Sato', student_id: 'STU-10293', email: 'ksato@university.edu', role: 'Treasurer', is_active: true },
        { full_name: 'Maya Patel', student_id: 'STU-10294', email: 'mpatel@university.edu', role: 'Secretary', is_active: true },
        { full_name: 'Jordan Brooks', student_id: 'STU-10295', email: 'jbrooks@university.edu', role: 'Member', is_active: true },
        { full_name: 'Samantha Lee', student_id: 'STU-10296', email: 'slee@university.edu', role: 'Member', is_active: true },
        { full_name: 'Devon Vance', student_id: 'STU-10297', email: 'dvance@university.edu', role: 'Member', is_active: true },
        { full_name: 'Chloe Nguyen', student_id: 'STU-10298', email: 'cnguyen@university.edu', role: 'Member', is_active: true },
        { full_name: 'Tariq Al-Mansoor', student_id: 'STU-10299', email: 'talmansoor@university.edu', role: 'Member', is_active: true },
        { full_name: 'Liam O\'Connor', student_id: 'STU-10300', email: 'loconnor@university.edu', role: 'Member', is_active: true },
    ];

    const initialEvents: OrganizationEvent[] = [
        {
            title: 'General Body Fall Orientation & Welcome Mixer',
            description: 'Introduction of officer board and planned semester activities.',
            planned_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            venue: 'Student Center Room 302',
            estimated_budget: '150.00',
        },
    ];

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        acronym: '',
        type: 'new',
        category: 'academic',
        description: '',
        mission_statement: '',
        faculty_advisor_name: '',
        faculty_advisor_email: '',
        faculty_advisor_department: '',
        faculty_advisor_confirmed: false,
        constitution_bylaws: '',
        has_non_discrimination_clause: false,
        members: initialMembers,
        events: initialEvents,
        submit_action: 'submit',
    });

    const activeMemberCount = data.members.filter((m) => m.is_active).length;
    const hasRequiredMembers = activeMemberCount >= 10;

    // Member helper functions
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

    // Event helper functions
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
        // Post via router
        post('/portal/applications');
    };

    const insertConstitutionTemplate = () => {
        setData(
            'constitution_bylaws',
            `ARTICLE I: NAME & PURPOSE\nThe name of this organization shall be ${data.name || '[Organization Name]'}. The mission is to advance student engagement, educational workshops, and community excellence.\n\nARTICLE II: MEMBERSHIP QUALIFICATIONS\nSection 1: Membership is open to all matriculated university students maintaining good academic standing.\nSection 2: Non-Discrimination: In accordance with university policy, no student shall be excluded on grounds of race, color, gender, religion, national origin, or disability.\n\nARTICLE III: EXECUTIVE OFFICERS\nThe executive board shall comprise President, Vice President, Treasurer, and Secretary, elected annually by simple majority.\n\nARTICLE IV: MEETINGS\nGeneral body meetings shall be conducted bi-weekly. Quorum consists of 50% of active members plus one officer.\n\nARTICLE V: AMENDMENTS\nConstitutional amendments require two-thirds vote of voting members after one week notice.`
        );
        setData('has_non_discrimination_clause', true);
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Organizations', href: '/portal/applications' },
                { title: 'New Proposal', href: '/portal/applications/create' },
            ]}
        >
            <Head title="Submit Student Organization Proposal" />

            <div className="flex flex-1 flex-col gap-6 p-6 md:p-8 max-w-7xl mx-auto w-full">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                            New Organization Proposal / Renewal
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            Complete all sections in accordance with university creation and renewal guidelines.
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
                            Save as Draft
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            disabled={processing}
                            onClick={() => handleSubmit('submit')}
                            className="bg-primary text-primary-foreground text-xs shadow-xs"
                        >
                            <Send className="mr-1.5 h-3.5 w-3.5" />
                            Submit for Administrative Review
                        </Button>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Form Area */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Section 1: Basic Organization Details */}
                        <Card className="border-border/60">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold flex items-center gap-2">
                                    <FileText className="h-5 w-5 text-primary" />
                                    1. Organization Profile
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Basic identity and purpose of your student organization
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid sm:grid-cols-3 gap-4">
                                    <div className="sm:col-span-2 space-y-1.5">
                                        <Label className="text-xs font-semibold">Official Organization Name *</Label>
                                        <Input
                                            placeholder="e.g. Society of Artificial Intelligence"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className="text-xs"
                                        />
                                        {errors.name && <p className="text-xs text-rose-600">{errors.name}</p>}
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">Acronym (Optional)</Label>
                                        <Input
                                            placeholder="e.g. SAI"
                                            value={data.acronym}
                                            onChange={(e) => setData('acronym', e.target.value)}
                                            className="text-xs font-mono"
                                        />
                                    </div>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">Submission Type *</Label>
                                        <Select
                                            value={data.type}
                                            onValueChange={(val) => setData('type', val)}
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
                                        {errors.category && <p className="text-xs text-rose-600">{errors.category}</p>}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold">Organization Description *</Label>
                                    <textarea
                                        rows={3}
                                        placeholder="Describe the primary activities, meeting formats, and scope of your organization..."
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
                                        placeholder="One or two sentences summarizing the core mission..."
                                        value={data.mission_statement}
                                        onChange={(e) => setData('mission_statement', e.target.value)}
                                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                                    />
                                    {errors.mission_statement && <p className="text-xs text-rose-600">{errors.mission_statement}</p>}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Section 2: Faculty Advisor Consent */}
                        <Card className="border-border/60">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold flex items-center gap-2">
                                    <GraduationCap className="h-5 w-5 text-primary" />
                                    2. Faculty Advisor Consent Form (RULE-ADV-01)
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    University policy requires all organizations to be sponsored by full-time faculty or exempt staff
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">Faculty Advisor Full Name *</Label>
                                        <Input
                                            placeholder="e.g. Prof. Alan Turing"
                                            value={data.faculty_advisor_name}
                                            onChange={(e) => setData('faculty_advisor_name', e.target.value)}
                                            className="text-xs"
                                        />
                                        {errors.faculty_advisor_name && <p className="text-xs text-rose-600">{errors.faculty_advisor_name}</p>}
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">Academic Department *</Label>
                                        <Input
                                            placeholder="e.g. Computer Science & Engineering"
                                            value={data.faculty_advisor_department}
                                            onChange={(e) => setData('faculty_advisor_department', e.target.value)}
                                            className="text-xs"
                                        />
                                        {errors.faculty_advisor_department && <p className="text-xs text-rose-600">{errors.faculty_advisor_department}</p>}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold">Advisor Institutional Email *</Label>
                                    <Input
                                        type="email"
                                        placeholder="advisor@university.edu"
                                        value={data.faculty_advisor_email}
                                        onChange={(e) => setData('faculty_advisor_email', e.target.value)}
                                        className="text-xs"
                                    />
                                    {errors.faculty_advisor_email && <p className="text-xs text-rose-600">{errors.faculty_advisor_email}</p>}
                                </div>

                                <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-muted/40 border border-border/50">
                                    <Checkbox
                                        id="advisor_confirmed"
                                        checked={data.faculty_advisor_confirmed}
                                        onCheckedChange={(checked) => setData('faculty_advisor_confirmed', !!checked)}
                                        className="mt-0.5"
                                    />
                                    <div className="space-y-0.5">
                                        <label
                                            htmlFor="advisor_confirmed"
                                            className="text-xs font-medium text-foreground cursor-pointer"
                                        >
                                            I affirm that the designated faculty advisor has reviewed our proposal and agreed to serve as faculty sponsor. *
                                        </label>
                                        <p className="text-[11px] text-muted-foreground">
                                            The Student Affairs Office sends an electronic verification token to the advisor upon submission.
                                        </p>
                                    </div>
                                </div>
                                {errors.faculty_advisor_confirmed && (
                                    <p className="text-xs text-rose-600">{errors.faculty_advisor_confirmed}</p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Section 3: Active Member Roster */}
                        <Card className="border-border/60">
                            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3">
                                <div>
                                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                                        <Users className="h-5 w-5 text-primary" />
                                        3. Active Member Roster (RULE-MEM-01)
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        Must attach an active roster of at least 10 enrolled students with valid student IDs
                                    </CardDescription>
                                </div>
                                <Badge
                                    className={
                                        hasRequiredMembers
                                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30 animate-pulse'
                                    }
                                >
                                    {activeMemberCount} / 10 Active Members ({hasRequiredMembers ? 'Quota Met' : 'Need More'})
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
                                                    placeholder="Student Name *"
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
                                                    placeholder="Role (e.g. Member)"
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
                                                    className="h-8 w-8 text-rose-600 hover:text-rose-700 hover:bg-rose-500/10"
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
                                    Add Student to Roster
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Section 4: Constitution & Bylaws */}
                        <Card className="border-border/60">
                            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3">
                                <div>
                                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                                        <ShieldCheck className="h-5 w-5 text-primary" />
                                        4. Constitution & Bylaws (RULE-BYLAW-01 & RULE-POL-01)
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        Must include clear officer structure, election procedures, and the non-discrimination clause
                                    </CardDescription>
                                </div>
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    onClick={insertConstitutionTemplate}
                                    className="text-xs gap-1"
                                >
                                    <FileCheck2 className="h-3.5 w-3.5 text-primary" />
                                    Load Bylaw Template
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold">Bylaws Text Content *</Label>
                                    <textarea
                                        rows={8}
                                        placeholder="Paste or draft complete bylaws (Article I: Name, Article II: Purpose, Article III: Officers, Article IV: Meetings)..."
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
                                        id="non_discrimination"
                                        checked={data.has_non_discrimination_clause}
                                        onCheckedChange={(checked) => setData('has_non_discrimination_clause', !!checked)}
                                        className="mt-0.5"
                                    />
                                    <div className="space-y-0.5">
                                        <label
                                            htmlFor="non_discrimination"
                                            className="text-xs font-semibold text-blue-950 dark:text-blue-200 cursor-pointer"
                                        >
                                            Affirm Institutional Non-Discrimination Policy (Mandatory) *
                                        </label>
                                        <p className="text-[11px] text-blue-900/80 dark:text-blue-200/80">
                                            "Our organization guarantees open membership to all enrolled students without restriction on race, religion, sex, national origin, or disability."
                                        </p>
                                    </div>
                                </div>
                                {errors.has_non_discrimination_clause && (
                                    <p className="text-xs text-rose-600">{errors.has_non_discrimination_clause}</p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Section 5: Planned Event Calendar */}
                        <Card className="border-border/60">
                            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3">
                                <div>
                                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                                        <Calendar className="h-5 w-5 text-primary" />
                                        5. Planned Event Calendar (RULE-EVT-01)
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        Submit at least one scheduled event, meeting, or activity for the term
                                    </CardDescription>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={addEvent}
                                    className="text-xs gap-1"
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                    Add Event
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {errors.events && (
                                    <p className="text-xs text-rose-600">{errors.events}</p>
                                )}

                                <div className="space-y-3">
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
                                                        placeholder="e.g. Kickoff Workshop"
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
                                                        placeholder="e.g. Student Union Room 102"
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
                                                        placeholder="0.00"
                                                        value={evt.estimated_budget}
                                                        onChange={(e) => updateEvent(idx, 'estimated_budget', e.target.value)}
                                                        className="text-xs h-8"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Sticky Sidebar: Master Rulebook Guide */}
                    <div className="space-y-4">
                        <Card className="border-border/60 sticky top-20">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                    <ShieldCheck className="h-4 w-4 text-primary" />
                                    Creation & Renewal Rulebook
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Official checklist evaluated by Student Affairs Office
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 text-xs">
                                <div className="space-y-2">
                                    <div className="flex items-start gap-2 p-2 rounded-lg bg-muted/40">
                                        {hasRequiredMembers ? (
                                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                        ) : (
                                            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                                        )}
                                        <div>
                                            <span className="font-semibold text-foreground">RULE-MEM-01: 10 Active Members</span>
                                            <p className="text-[11px] text-muted-foreground">
                                                Current: {activeMemberCount} / 10 members
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2 p-2 rounded-lg bg-muted/40">
                                        {data.faculty_advisor_confirmed && data.faculty_advisor_name ? (
                                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                        ) : (
                                            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                                        )}
                                        <div>
                                            <span className="font-semibold text-foreground">RULE-ADV-01: Advisor Consent</span>
                                            <p className="text-[11px] text-muted-foreground">
                                                Faculty sponsorship confirmed
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2 p-2 rounded-lg bg-muted/40">
                                        {data.constitution_bylaws.length >= 50 ? (
                                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                        ) : (
                                            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                                        )}
                                        <div>
                                            <span className="font-semibold text-foreground">RULE-BYLAW-01: Constitutional Bylaws</span>
                                            <p className="text-[11px] text-muted-foreground">
                                                Structure & election mechanics
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2 p-2 rounded-lg bg-muted/40">
                                        {data.has_non_discrimination_clause ? (
                                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                        ) : (
                                            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                                        )}
                                        <div>
                                            <span className="font-semibold text-foreground">RULE-POL-01: Non-Discrimination</span>
                                            <p className="text-[11px] text-muted-foreground">
                                                Affirmative statement confirmed
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2 p-2 rounded-lg bg-muted/40">
                                        {data.events.length >= 1 && data.events[0]?.title ? (
                                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                        ) : (
                                            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                                        )}
                                        <div>
                                            <span className="font-semibold text-foreground">RULE-EVT-01: Event Calendar</span>
                                            <p className="text-[11px] text-muted-foreground">
                                                At least 1 planned activity scheduled
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 mt-4 space-y-1.5">
                                    <div className="flex items-center gap-1.5 font-semibold text-foreground">
                                        <Info className="h-4 w-4 text-primary" />
                                        5-Business-Day SLA
                                    </div>
                                    <p className="text-[11px] text-muted-foreground">
                                        Once submitted, the Student Affairs Office has 5 business days to review your proposal and provide approval or actionable revision notes.
                                    </p>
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
                                        Submit for Review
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
                                        Save Draft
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
