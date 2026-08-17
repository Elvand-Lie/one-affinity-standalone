import { NextRequest, NextResponse } from 'next/server';
import { randomInt } from 'node:crypto';
import { rateLimit, rateLimitUnavailable, tooManyRequests } from '@/lib/rate-limit';
import { createOtpHash, createOtpToken, getOtpSecret, otpMatches, readOtpToken } from '@/lib/otp';

const OTP_COOKIE = 'affinity-otp';
const OTP_MAX_AGE = 3600;

export async function POST(request: NextRequest) {
    // Throttle OTP requests/verifications: max 5 per minute per IP (anti-brute-force)
    const rl = await rateLimit(request, { key: 'send-otp', limit: 5, windowMs: 60_000 });
    if (!rl) return rateLimitUnavailable();
    if (!rl.ok) return tooManyRequests(rl.retryAfter);

    let body: { email?: unknown; otp?: unknown };
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
    }
    if (body.otp !== undefined && (typeof body.otp !== 'string' || !/^\d{6}$/.test(body.otp))) {
        return NextResponse.json({ error: 'Verification code must contain 6 digits.' }, { status: 400 });
    }
    const otp = body.otp as string | undefined;

    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const otpSecret = getOtpSecret();

    if (!serviceRoleKey || !supabaseUrl || !otpSecret) {
        return NextResponse.json({ error: 'Server config error' }, { status: 500 });
    }

    if (otp) {
        // Verify the signed cookie so the flow works across serverless instances.
        const record = readOtpToken(request.cookies.get(OTP_COOKIE)?.value ?? '', otpSecret);
        if (!record || record.email !== email) {
            return NextResponse.json({ error: 'No OTP sent. Please request a new code.' }, { status: 400 });
        }
        if (Date.now() - record.timestamp > OTP_MAX_AGE * 1000) {
            const response = NextResponse.json({ error: 'OTP expired. Please request a new code.' }, { status: 400 });
            response.cookies.delete(OTP_COOKIE);
            return response;
        }
        if (!otpMatches(record, otp, otpSecret)) {
            return NextResponse.json({ error: 'Invalid code. Please try again.' }, { status: 400 });
        }

        // OTP correct — confirm user in Supabase auth before reporting success.
        try {
            const listRes = await fetch(`${supabaseUrl}/auth/v1/admin/users?page=1&per_page=1000`, {
                headers: {
                    apikey: serviceRoleKey,
                    Authorization: `Bearer ${serviceRoleKey}`,
                },
            });
            if (!listRes.ok) throw new Error();

            const listData = await listRes.json();
            const user = listData.users?.find((candidate: { email?: string }) => candidate.email?.toLowerCase() === email);
            if (!user) {
                return NextResponse.json({ error: 'Account not found.' }, { status: 400 });
            }
            if (!user.email_confirmed_at) {
                const confirmRes = await fetch(`${supabaseUrl}/auth/v1/admin/users/${user.id}`, {
                    method: 'PUT',
                    headers: {
                        apikey: serviceRoleKey,
                        Authorization: `Bearer ${serviceRoleKey}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ email_confirm: true }),
                });
                if (!confirmRes.ok) throw new Error();
            }
        } catch {
            return NextResponse.json({ error: 'Failed to confirm account. Please try again.' }, { status: 502 });
        }

        const response = NextResponse.json({ success: true });
        response.cookies.delete(OTP_COOKIE);
        return response;
    }

    // Step: Request/Resend OTP — check user status in Supabase first
    try {
        const listRes = await fetch(`${supabaseUrl}/auth/v1/admin/users?page=1&per_page=1000`, {
            headers: {
                apikey: serviceRoleKey,
                Authorization: `Bearer ${serviceRoleKey}`,
            },
        });
        if (listRes.ok) {
            const listData = await listRes.json();
            const user = listData.users?.find((candidate: { email?: string }) => candidate.email?.toLowerCase() === email);
            if (!user) {
                return NextResponse.json({ error: 'Account not found. Please sign up first.' }, { status: 400 });
            }
            if (user.email_confirmed_at) {
                return NextResponse.json({ error: 'Account is already verified. Please sign in.' }, { status: 400 });
            }
        }
    } catch {
        // If lookup temporarily fails, continue to generate code if keys exist
    }

    // Generate 6-digit OTP
    const brevoKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;
    if (!brevoKey || !senderEmail) {
        return NextResponse.json({ error: 'Server config error' }, { status: 500 });
    }
    const code = randomInt(100000, 1000000).toString();
    const otpToken = createOtpToken({ email, codeHash: createOtpHash(email, code, otpSecret), timestamp: Date.now() }, otpSecret);

    // Send via Brevo
    const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Inter,-apple-system,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;min-height:100vh;">
<tr><td align="center" style="padding:40px 20px;">
<table width="480" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06);">
<tr><td style="background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);padding:32px 40px;text-align:center;">
<div style="width:48px;height:48px;margin:0 auto;display:flex;align-items:center;justify-content:center;">
<svg width="40" height="40" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" style="display:block;">
<path d="M100 15 L190 175 L10 175 Z" fill="white"/>
<path d="M100 65 L145 150 L55 150 Z" fill="#0f172a"/>
<path d="M100 85 L120 130 L80 130 Z" fill="white"/>
<path d="M130 130 L145 150 L160 150 L145 120 Z" fill="white"/>
</svg>
</div>
<h1 style="color:#fff;font-size:18px;font-weight:700;margin:12px 0 2px 0;">One Affinity</h1>
<p style="color:#94a3b8;font-size:11px;text-transform:uppercase;letter-spacing:1.5px;margin:0;">Advisory Platform</p>
</td></tr>
<tr><td style="padding:40px;">
<h2 style="color:#0f172a;font-size:22px;font-weight:700;margin:0 0 8px 0;">Verify your email</h2>
<p style="color:#64748b;font-size:14px;line-height:1.6;margin:0 0 28px 0;">Enter this code to complete your signup. This code expires in 1 hour.</p>
<div style="background:#f8fafc;border:2px dashed #cbd5e1;border-radius:14px;padding:24px 40px;text-align:center;margin-bottom:28px;">
<span style="font-size:36px;font-weight:800;letter-spacing:8px;color:#0f172a;">${code}</span>
</div>
<p style="color:#94a3b8;font-size:13px;line-height:1.6;margin:0;">If you didn't create an account, you can safely ignore this email.</p>
</td></tr>
<tr><td style="background:#f8fafc;padding:24px 40px;border-top:1px solid #e2e8f0;text-align:center;">
<p style="color:#94a3b8;font-size:11px;margin:0;">© 2025 One Affinity. All rights reserved.<br/>This is an automated email — please do not reply.</p>
</td></tr>
</table>
</td></tr>
</table>
</body></html>`;

    try {
        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'api-key': brevoKey,
                'Content-Type': 'application/json',
                'accept': 'application/json',
            },
            body: JSON.stringify({
                sender: { name: process.env.BREVO_SENDER_NAME || 'One Affinity', email: senderEmail },
                to: [{ email }],
                subject: 'One Affinity — Your verification code',
                htmlContent: html,
                ...(process.env.BREVO_SANDBOX === 'true' ? { headers: { 'X-Sib-Sandbox': 'drop' } } : {}),
            }),
        });
        if (!res.ok) {
            return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
        }
        const response = NextResponse.json({ success: true });
        response.cookies.set(OTP_COOKIE, otpToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: OTP_MAX_AGE,
            path: '/',
        });
        return response;
    } catch {
        return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
    }
}
