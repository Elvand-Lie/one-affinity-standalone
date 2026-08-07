import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, tooManyRequests } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
    // Throttle signup attempts: max 5 per minute per IP
    const rl = rateLimit(request, { key: 'signup', limit: 5, windowMs: 60_000 });
    if (!rl.ok) return tooManyRequests(rl.retryAfter);

    const { email, password } = await request.json();

    if (!email || !password) {
        return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (!serviceKey || !supabaseUrl) {
        return NextResponse.json({ error: 'Server config error' }, { status: 500 });
    }

    try {
        const res = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
            method: 'POST',
            headers: {
                'apikey': serviceKey,
                'Authorization': `Bearer ${serviceKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email,
                password,
                email_confirm: false,
            }),
        });

        const data = await res.json();

        if (!res.ok) {
            // User already exists
            if (data?.error_code === 'email_exists' || data?.code === 422 || data?.msg?.includes('already')) {
                return NextResponse.json({ error: 'Account already exists. Please sign in.' }, { status: 409 });
            }
            return NextResponse.json({ error: data?.msg || data?.message || 'Signup failed' }, { status: res.status });
        }

        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
