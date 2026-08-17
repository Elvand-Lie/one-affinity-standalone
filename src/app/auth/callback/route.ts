import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get('code');
    const next = requestUrl.searchParams.get('next');

    if (code) {
        const supabase = await createClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
            console.error('[Auth Callback] Failed to exchange code for session:', error.message);
        }
    }

    const forwardedHost = request.headers.get('x-forwarded-host');
    const forwardedProto = request.headers.get('x-forwarded-proto') || 'https';
    const isDev = process.env.NODE_ENV === 'development';

    const origin = !isDev && forwardedHost
        ? `${forwardedProto}://${forwardedHost}`
        : requestUrl.origin;

    // Allow only relative internal paths for `next` to avoid open-redirects
    const safeNext = next && next.startsWith('/') ? next : '/dashboard';
    return NextResponse.redirect(`${origin}${safeNext}`);
}
