'use client';

import { useState, Suspense } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, LogIn, AlertCircle, Loader2, CheckCircle, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gradient-to-br from-surface-50 via-primary-50/30 to-surface-100 flex items-center justify-center p-4">
                <Loader2 className="w-6 h-6 text-surface-400 animate-spin" />
            </div>
        }>
            <LoginForm />
        </Suspense>
    );
}

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const supabase = createBrowserClient();

    const [email, setEmail] = useState(() => searchParams.get('email') || '');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login');
    const [message, setMessage] = useState(() =>
        searchParams.get('verified') === 'true'
            ? 'Email verified successfully! Please sign in with your credentials.'
            : ''
    );

    const handleResetRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        });

        setLoading(false);
        if (error) {
            setError(error.message);
        } else {
            setMessage('If an account exists for that email, a password reset link has been sent.');
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');

        const { error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
            const errLower = error.message?.toLowerCase() || '';
            if (errLower.includes('email not confirmed') || errLower.includes('not confirmed')) {
                // Unconfirmed user attempting to log in -> send OTP and redirect to /verify
                sessionStorage.setItem('signup_password', password);
                router.push(`/verify?email=${encodeURIComponent(email)}`);
                return;
            }
            setError(error.message);
            setLoading(false);
        } else {
            // Check if email is verified
            const { data: { user } } = await supabase.auth.getUser();
            if (user && !user.email_confirmed_at) {
                await supabase.auth.signOut();
                // Send OTP and redirect to verify
                sessionStorage.setItem('signup_password', password);
                router.push(`/verify?email=${encodeURIComponent(email)}`);
                return;
            }
            router.push('/dashboard');
            router.refresh();
        }
    };

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        const res = await fetch('/api/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        const data = await res.json();

        if (!res.ok) {
            setError(data.error || 'Signup failed');
            setLoading(false);
        } else {
            // Save password for auto-login after OTP verify
            sessionStorage.setItem('signup_password', password);
            router.push(`/verify?email=${encodeURIComponent(email)}`);
        }
    };

    const handleResendToVerify = (e: React.MouseEvent) => {
        e.preventDefault();
        if (!email) {
            setError('Please enter your email address first.');
            return;
        }
        if (password) {
            sessionStorage.setItem('signup_password', password);
        }
        router.push(`/verify?email=${encodeURIComponent(email)}`);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-surface-50 via-primary-50/30 to-surface-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo / Brand */}
                <div className="text-center mb-8">
                    <img src="/ap-logo-icon.png" alt="One Affinity" className="w-16 h-16 mx-auto mb-4 rounded-2xl" />
                    <h1 className="text-2xl font-bold text-surface-900 tracking-tight">One Affinity</h1>
                    <p className="text-surface-500 mt-1">Advisory Platform</p>
                </div>

                {/* Card */}
                <div className="bg-white rounded-2xl shadow-xl shadow-surface-200/50 border border-surface-100 p-8">
                    <h2 className="text-xl font-bold text-surface-900 mb-1">
                        {mode === 'login' ? 'Welcome back' : mode === 'signup' ? 'Create account' : 'Reset password'}
                    </h2>
                    <p className="text-sm text-surface-400 mb-6">
                        {mode === 'login'
                            ? 'Sign in to access your consultations'
                            : mode === 'signup'
                                ? 'Sign up to get started'
                                : 'Enter your email and we’ll send you a reset link'
                        }
                    </p>

                    {error && (
                        <div className="flex flex-col gap-1 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm mb-4">
                            <div className="flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                <span>{error}</span>
                            </div>
                            {mode === 'login' && (
                                <button
                                    type="button"
                                    onClick={handleResendToVerify}
                                    className="text-xs text-primary-600 hover:text-primary-800 font-semibold underline text-left mt-1 ml-6 cursor-pointer"
                                >
                                    Haven&apos;t verified your email yet? Enter verification code →
                                </button>
                            )}
                        </div>
                    )}

                    {message && (
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 text-sm mb-4">
                            <CheckCircle className="w-4 h-4 flex-shrink-0" />
                            {message}
                        </div>
                    )}

                    <form onSubmit={mode === 'login' ? handleLogin : mode === 'signup' ? handleSignUp : handleResetRequest} className="space-y-4">
                        {/* Email */}
                        <div>
                            <label className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-1.5 block">
                                Email
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    required
                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-200 bg-surface-50 text-sm placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        {mode !== 'reset' && (
                        <div>
                            <label className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-1.5 block">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    required
                                    minLength={8}
                                    className="w-full pl-10 pr-10 py-3 rounded-xl border border-surface-200 bg-surface-50 text-sm placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            {mode === 'login' && (
                                <div className="flex justify-between items-center mt-1.5">
                                    <button
                                        type="button"
                                        onClick={handleResendToVerify}
                                        className="text-xs text-surface-400 hover:text-surface-600 transition-colors cursor-pointer"
                                    >
                                        Verify email code
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => { setMode('reset'); setError(''); setMessage(''); }}
                                        className="text-xs text-primary-600 font-medium hover:text-primary-700 transition-colors cursor-pointer"
                                    >
                                        Forgot password?
                                    </button>
                                </div>
                            )}
                        </div>
                        )}

                        {mode === 'signup' && (
                            <div>
                                <label className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-1.5 block">
                                    Confirm Password
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="••••••••"
                                        required
                                        minLength={8}
                                        className="w-full pl-10 pr-10 py-3 rounded-xl border border-surface-200 bg-surface-50 text-sm placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600 transition-colors"
                                    >
                                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl gradient-primary text-white font-semibold text-sm shadow-lg shadow-primary-500/20 hover:shadow-primary-500/40 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <LogIn className="w-4 h-4" />
                            )}
                            {loading
                                ? (mode === 'login' ? 'Signing in...' : mode === 'signup' ? 'Creating account...' : 'Sending link...')
                                : (mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link')
                            }
                        </button>
                    </form>

                    {/* Toggle mode */}
                    <div className="mt-6 text-center">
                        {mode === 'reset' ? (
                            <button
                                type="button"
                                onClick={() => { setMode('login'); setError(''); setMessage(''); }}
                                className="text-sm text-primary-600 font-semibold hover:text-primary-700 transition-colors cursor-pointer"
                            >
                                Back to sign in
                            </button>
                        ) : (
                            <div className="text-sm text-surface-400">
                                {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMode(mode === 'login' ? 'signup' : 'login');
                                        setError('');
                                        setMessage('');
                                    }}
                                    className="text-primary-600 font-semibold hover:text-primary-700 transition-colors cursor-pointer"
                                >
                                    {mode === 'login' ? 'Sign Up' : 'Sign In'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center text-xs text-surface-400 mt-6">
                    © 2025 One Affinity. All rights reserved.
                </p>
            </div>
        </div>
    );
}
