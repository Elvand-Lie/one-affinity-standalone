'use client';

import { useState, Suspense } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, Loader2, ArrowLeft, CheckCircle, Mail } from 'lucide-react';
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
    const searchParams = useSearchParams();
    const supabase = createBrowserClient();
    const email = (searchParams.get('email') || '').trim().toLowerCase();

    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const resendConfirmation = async () => {
        if (!email) {
            setError('Email address is missing. Please return to sign up.');
            return;
        }
        setSending(true);
        setError('');
        const { error: resendError } = await supabase.auth.resend({
            type: 'signup',
            email,
            options: {
                emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent('/dashboard')}`,
            },
        });
        setSending(false);
        if (resendError) {
            setError(resendError.message);
        } else {
            setSuccess('A new confirmation link has been sent.');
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
                    <h2 className="text-xl font-bold text-surface-900 mb-1">Check your email</h2>
                    <p className="text-sm text-surface-400 mb-6">
                        We sent a confirmation link to{' '}
                        <span className="font-semibold text-surface-600">{email || 'your email'}</span>
                    </p>

                    {sending && (
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 text-sm mb-4">
                            <Loader2 className="w-4 h-4 flex-shrink-0 animate-spin" />
                            Sending confirmation link...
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

                    <div className="flex items-center gap-2 p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 text-sm">
                        <Mail className="w-4 h-4 flex-shrink-0" />
                        Open the link in that email to activate your account.
                    </div>

                    <div className="mt-6 text-center space-y-3">
                        <p className="text-sm text-surface-400">
                            Didn&apos;t receive the link?{' '}
                            <button
                                onClick={resendConfirmation}
                                disabled={sending || !email}
                                className="text-primary-600 font-semibold hover:text-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            >
                                Resend confirmation link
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
