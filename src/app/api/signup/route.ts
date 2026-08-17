import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, rateLimitUnavailable, tooManyRequests } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
    // Throttle signup attempts: max 5 per minute per IP
    const rl = await rateLimit(request, { key: 'signup', limit: 5, windowMs: 60_000 });
    if (!rl) return rateLimitUnavailable();
    if (!rl.ok) return tooManyRequests(rl.retryAfter);

    let body: { email?: unknown; password?: unknown };
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 8 || password.length > 128) {
        return NextResponse.json({ error: 'A valid email and password of 8–128 characters are required.' }, { status: 400 });
    }

    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (!serviceKey || !supabaseUrl) {
        return NextResponse.json({ error: 'Server config error' }, { status: 500 });
    }

    try {
        // First, check if the user already exists in Supabase
        const listRes = await fetch(`${supabaseUrl}/auth/v1/admin/users?page=1&per_page=1000`, {
            headers: {
                apikey: serviceKey,
                Authorization: `Bearer ${serviceKey}`,
            },
        });

        if (listRes.ok) {
            const listData = await listRes.json();
            const existingUser = listData.users?.find((u: { email?: string }) => u.email?.toLowerCase() === email);

            if (existingUser) {
                if (existingUser.email_confirmed_at) {
                    // Case A: Existing confirmed user -> reject with 409
                    return NextResponse.json({ error: 'Account already exists. Please sign in.' }, { status: 409 });
                }

                // Case B: Existing unconfirmed user -> update password so latest credentials work and allow verification resumption
                const updateRes = await fetch(`${supabaseUrl}/auth/v1/admin/users/${existingUser.id}`, {
                    method: 'PUT',
                    headers: {
                        apikey: serviceKey,
                        Authorization: `Bearer ${serviceKey}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ password }),
                });

                if (!updateRes.ok) {
                    return NextResponse.json({ error: 'Failed to update unconfirmed account. Please try again.' }, { status: 502 });
                }

                return NextResponse.json({
                    success: true,
                    unconfirmed: true,
                    message: 'Account exists but is unconfirmed. Verification code sent.',
                });
            }
        }

        // Case C: New user -> create via admin API
        const createRes = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
            method: 'POST',
            headers: {
                apikey: serviceKey,
                Authorization: `Bearer ${serviceKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email,
                password,
                email_confirm: false,
            }),
        });

        const data = await createRes.json();

        if (!createRes.ok) {
            // Handle race condition or duplicate detection
            if (data?.error_code === 'email_exists' || data?.code === 422 || data?.msg?.includes('already')) {
                return NextResponse.json({ error: 'Account already exists. Please sign in.' }, { status: 409 });
            }
            return NextResponse.json({ error: data?.msg || data?.message || 'Signup failed' }, { status: createRes.status });
        }

        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
