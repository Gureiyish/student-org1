import { Form, Head, Link } from '@inertiajs/react';
import { ArrowRight, Eye, EyeOff, GraduationCap, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { PageLoader } from '@/components/page-loader';
import SmartOrgAuthShell from '@/components/auth/smart-org-auth-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';

type Props = { passwordRules: string };

export default function Register({ passwordRules }: Props) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    return (
        <>
            <Head title="Create an account" />
            <SmartOrgAuthShell mode="register" title="Create an account" description="Enter your details below to create your student leader account">
                <div className="border-b border-border bg-muted/40 px-6 py-3.5 sm:px-8">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-primary">
                            <GraduationCap className="h-4 w-4 text-[oklch(0.78_0.17_200)]" /> Student Portal Registration
                        </span>
                        <span className="rounded border border-primary/20 bg-card px-2 py-0.5 font-bold text-foreground">
                            AY 2026-2027
                        </span>
                    </div>
                </div>

                <Form {...store.form()} resetOnSuccess={['password', 'password_confirmation']} disableWhileProcessing className="space-y-5 p-6 sm:p-8 md:p-10">
                    {({ processing, errors }) => (
                        <>
                            <PageLoader visible={processing} title="SMART ORG." subtitle="Creating your account..." />
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-sm font-semibold text-foreground">Full Name</Label>
                                <div className="relative">
                                    <UserRound className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="name"
                                        type="text"
                                        required
                                        autoFocus
                                        autoComplete="name"
                                        name="name"
                                        placeholder="Full name"
                                        className="h-11 rounded-xl border-border bg-background text-foreground placeholder:text-muted-foreground pl-10 focus-visible:ring-primary/40"
                                    />
                                </div>
                                <InputError message={errors.name} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-sm font-semibold text-foreground">Email address</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="email"
                                        type="email"
                                        required
                                        autoComplete="email"
                                        name="email"
                                        placeholder="email@example.com"
                                        className="h-11 rounded-xl border-border bg-background text-foreground placeholder:text-muted-foreground pl-10 focus-visible:ring-primary/40"
                                    />
                                </div>
                                <InputError message={errors.email} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password" className="text-sm font-semibold text-foreground">Password</Label>
                                <div className="relative">
                                    <LockKeyhole className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        autoComplete="new-password"
                                        name="password"
                                        placeholder="Create a password"
                                        passwordrules={passwordRules}
                                        className="h-11 rounded-xl border-border bg-background text-foreground placeholder:text-muted-foreground pl-10 pr-10 focus-visible:ring-primary/40"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3.5 top-3.5 text-muted-foreground hover:text-foreground transition-colors"
                                        aria-label="Toggle password visibility"
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                                <InputError message={errors.password} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password_confirmation" className="text-sm font-semibold text-foreground">Confirm password</Label>
                                <div className="relative">
                                    <LockKeyhole className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="password_confirmation"
                                        type={showConfirmation ? 'text' : 'password'}
                                        required
                                        autoComplete="new-password"
                                        name="password_confirmation"
                                        placeholder="Confirm password"
                                        passwordrules={passwordRules}
                                        className="h-11 rounded-xl border-border bg-background text-foreground placeholder:text-muted-foreground pl-10 pr-10 focus-visible:ring-primary/40"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmation(!showConfirmation)}
                                        className="absolute right-3.5 top-3.5 text-muted-foreground hover:text-foreground transition-colors"
                                        aria-label="Toggle confirmation visibility"
                                    >
                                        {showConfirmation ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                                <InputError message={errors.password_confirmation} />
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                data-test="register-user-button"
                                className="h-12 w-full cursor-pointer rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-md hover:opacity-90 transition-opacity"
                            >
                                {processing && <Spinner />} Create account <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </>
                    )}
                </Form>

                <div className="flex items-center justify-between border-t border-border bg-muted/40 px-6 py-4 text-xs text-muted-foreground sm:px-8">
                    <span>Already have an account? <Link href={login()} className="font-bold text-primary hover:underline">Log in</Link></span>
                    <span>✓ FERPA Compliant SSO</span>
                </div>
            </SmartOrgAuthShell>
        </>
    );
}

Register.layout = null;
