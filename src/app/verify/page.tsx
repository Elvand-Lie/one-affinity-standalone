'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, Loader2, ArrowLeft, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function VerifyPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gradient-to-br from-surface-50 via-primary-50/30 to-surface-100 flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-surface-400 animate-spin" />
            </div>
        }>
            <VerifyContent />
        </Suspense>
    );
}

function VerifyContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const supabase = createBrowserClient();
    const email = searchParams.get('email') || '';

    const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [resendCooldown, setResendCooldown] = useState(0);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const otpSentRef = useRef(false);

    const sendOtp = async () => {
        if (!email) {
            setError('No email address provided. Please return to sign in.');
            return;
        }
        setSending(true);
        setError('');
        try {
            const res = await fetch('/api/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            const data = await res.json();
            setSending(false);
            if (data.error) {
                setError(data.error);
            } else {
                setResendCooldown(60);
                setSuccess('Verification code sent! Check your email.');
                setTimeout(() => setSuccess(''), 5000);
            }
        } catch {
            setSending(false);
            setError('Failed to send verification code. Please check your connection.');
        }
    };

    useEffect(() => {
        inputRefs.current[0]?.focus();
        if (email && !otpSentRef.current) {
            otpSentRef.current = true;
            sendOtp();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [email]);

    useEffect(() => {
        if (resendCooldown <= 0) return;
        const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
        return () => clearTimeout(t);
    }, [resendCooldown]);

    const handleDigitChange = (idx: number, val: string) => {
        const clean = val.replace(/\D/g, '').slice(-1);
        const next = [...digits];
        next[idx] = clean;
        setDigits(next);
        if (clean && idx < 5) inputRefs.current[idx + 1]?.focus();
    };

    const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
            inputRefs.current[idx - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
        if (pasted.length > 0) {
            const next = pasted.split('').concat(Array(6 - pasted.length).fill('')).slice(0, 6);
            setDigits(next);
            inputRefs.current[Math.min(pasted.length, 5)]?.focus();
        }
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const otp = digits.join('');
        if (otp.length !== 6) {
            setError('Please enter all 6 digits');
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp }),
            });
            const data = await res.json();

            if (!res.ok || data.error) {
                setError(data.error || 'Verification failed. Please try again.');
                setLoading(false);
            } else {
                // OTP verified — try auto sign-in with Supabase if password exists in sessionStorage
                const password = sessionStorage.getItem('signup_password') || '';
                if (password) {
                    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
                    if (signInError) {
                        router.push(`/login?verified=true&email=${encodeURIComponent(email)}`);
                        return;
                    }
                    router.push('/dashboard');
                    router.refresh();
                } else {
                    router.push(`/login?verified=true&email=${encodeURIComponent(email)}`);
                }
            }
        } catch {
            setError('Verification request failed. Please check your network.');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-surface-50 via-primary-50/30 to-surface-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-surface-900 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-surface-500/20 overflow-hidden">
                        <img src="/ap-logo-icon.png" alt="One Affinity" className="w-12 h-12 rounded-xl" />
                    </div>
                    <h1 className="text-2xl font-bold text-surface-900 tracking-tight">One Affinity</h1>
                    <p className="text-surface-500 mt-1">Advisory Platform</p>
                </div>

                <div className="bg-white rounded-2xl shadow-xl shadow-surface-200/50 border border-surface-100 p-8">
                    <h2 className="text-xl font-bold text-surface-900 mb-1">Verify your email</h2>
                    <p className="text-sm text-surface-400 mb-6">
                        Enter the 6-digit code sent to{' '}
                        <span className="font-semibold text-surface-600">{email || 'your email'}</span>
                    </p>

                    {sending && (
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 text-sm mb-4">
                            <Loader2 className="w-4 h-4 flex-shrink-0 animate-spin" />
                            Sending verification code...
                        </div>
                    )}

                    {success && (
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 text-sm mb-4">
                            <CheckCircle className="w-4 h-4 flex-shrink-0" />
                            {success}
                        </div>
                    )}

                    {error && (
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm mb-4">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleVerify} className="space-y-6">
                        <div className="flex justify-center gap-2" onPaste={handlePaste}>
                            {digits.map((d, i) => (
                                <input
                                    key={i}
                                    ref={(el) => { inputRefs.current[i] = el; }}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={d}
                                    onChange={(e) => handleDigitChange(i, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(i, e)}
                                    className="w-12 h-14 text-center text-xl font-bold rounded-xl border border-surface-200 bg-surface-50 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                                />
                            ))}
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !email}
                            className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl gradient-primary text-white font-semibold text-sm shadow-lg shadow-primary-500/20 hover:shadow-primary-500/40 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                            {loading ? 'Verifying...' : 'Verify Email'}
                        </button>
                    </form>

                    <div className="mt-6 text-center space-y-3">
                        <p className="text-sm text-surface-400">
                            Didn&apos;t receive the code?{' '}
                            <button
                                onClick={sendOtp}
                                disabled={resendCooldown > 0 || sending || !email}
                                className="text-primary-600 font-semibold hover:text-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            >
                                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
                            </button>
                        </p>
                        <Link
                            href="/login"
                            className="inline-flex items-center gap-1.5 text-sm text-surface-400 hover:text-surface-600 transition-colors"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            Back to login
                        </Link>
                    </div>
                </div>

                <p className="text-center text-xs text-surface-400 mt-6">
                    © 2025 One Affinity. All rights reserved.
                </p>
            </div>
        </div>
    );
}
