import { Form, Head, Link } from '@inertiajs/react';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { PageLoader } from '@/components/page-loader';
import SmartOrgAuthShell from '@/components/auth/smart-org-auth-shell';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import PasskeyVerify from '@/components/passkey-verify';

type Props = { status?: string; canResetPassword: boolean };

export default function Login({ status, canResetPassword }: Props) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <>
            <Head title="Sign In — SMART ORG." />
            <PasskeyVerify />
            <SmartOrgAuthShell mode="login" title="Welcome Back" description="Sign in to access your Student Organization portal">
                <Form {...store.form()} resetOnSuccess={['password']} className="space-y-5 p-6 sm:p-8">
                    {({ processing, errors }) => <>
                        <PageLoader visible={processing} title="SMART ORG." subtitle="Signing in..." />
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-foreground">Email or Student ID</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    placeholder="you@university.edu"
                                    className="h-11 rounded-xl border-border pl-10 bg-background text-foreground placeholder:text-muted-foreground focus-visible:ring-primary/40"
                                />
                            </div>
                            <InputError message={errors.email} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-foreground">Password</Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    required
                                    autoComplete="current-password"
                                    placeholder="Enter your password"
                                    className="h-11 rounded-xl border-border pl-10 pr-10 bg-background text-foreground placeholder:text-muted-foreground focus-visible:ring-primary/40"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition-colors"
                                    aria-label="Toggle password visibility"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                            <InputError message={errors.password} />
                        </div>
                        <div className="flex items-center justify-between gap-3 pt-0.5">
                            <label htmlFor="remember" className="flex items-center gap-3 text-sm text-muted-foreground cursor-pointer">
                                <Checkbox id="remember" name="remember" /> Keep me signed in
                            </label>
                            {canResetPassword && (
                                <Link href="/forgot-password" className="text-xs font-semibold text-primary hover:underline">
                                    Forgot password?
                                </Link>
                            )}
                        </div>
                        <Button
                            type="submit"
                            disabled={processing}
                            data-test="login-button"
                            className="h-11 w-full rounded-xl bg-primary font-bold text-primary-foreground shadow-md hover:opacity-90 transition-opacity"
                        >
                            {processing && <Spinner />} Sign In <span className="ml-2">→</span>
                        </Button>
                        {status && <p className="text-center text-sm text-emerald-600">{status}</p>}
                        <p className="text-center text-sm text-muted-foreground">
                            Don't have an account?{' '}
                            <Link href={register()} className="font-semibold text-primary hover:underline">Sign up</Link>
                        </p>
                    </>}
                </Form>

            </SmartOrgAuthShell>
        </>
    );
}

Login.layout = null;
