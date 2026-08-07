import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import { rateLimit, tooManyRequests } from '@/lib/rate-limit';

const OTP_FILE = '/tmp/affinity-otp-store.json';

function loadStore(): Record<string, { code: string; timestamp: number }> {
    try {
        if (fs.existsSync(OTP_FILE)) {
            return JSON.parse(fs.readFileSync(OTP_FILE, 'utf-8'));
        }
    } catch {}
    return {};
}

function saveStore(store: Record<string, { code: string; timestamp: number }>) {
    try {
        fs.writeFileSync(OTP_FILE, JSON.stringify(store));
    } catch {}
}

export async function POST(request: NextRequest) {
    // Throttle OTP requests/verifications: max 5 per minute per IP (anti-brute-force)
    const rl = rateLimit(request, { key: 'send-otp', limit: 5, windowMs: 60_000 });
    if (!rl.ok) return tooManyRequests(rl.retryAfter);

    const { email, otp } = await request.json();
    const store = loadStore();

    if (otp) {
        // Verify
        const record = store[email];
        if (!record) {
            return NextResponse.json({ error: 'No OTP sent. Please request a new code.' }, { status: 400 });
        }
        if (Date.now() - record.timestamp > 3600000) {
            delete store[email];
            saveStore(store);
            return NextResponse.json({ error: 'OTP expired. Please request a new code.' }, { status: 400 });
        }
        if (record.code !== otp) {
            return NextResponse.json({ error: 'Invalid code. Please try again.' }, { status: 400 });
        }
        // OTP correct — auto-confirm user in Supabase via admin API
        delete store[email];
        saveStore(store);

        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        if (serviceRoleKey && supabaseUrl) {
            try {
                // List users to find by email
                const listRes = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
                    headers: {
                        'apikey': serviceRoleKey,
                        'Authorization': `Bearer ${serviceRoleKey}`,
                    },
                });
                if (listRes.ok) {
                    const listData = await listRes.json();
                    const user = listData.users?.find((u: { email?: string }) => u.email === email);
                    if (user && !user.email_confirmed_at) {
                        // Confirm the user
                        await fetch(`${supabaseUrl}/auth/v1/admin/users/${user.id}`, {
                            method: 'PUT',
                            headers: {
                                'apikey': serviceRoleKey,
                                'Authorization': `Bearer ${serviceRoleKey}`,
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({ email_confirm: true }),
                        });
                    }
                }
            } catch {
                // Non-critical: user might already be confirmed
            }
        }

        return NextResponse.json({ success: true });
    }

    // Generate 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    store[email] = { code, timestamp: Date.now() };
    saveStore(store);

    // Send via Resend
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
                'api-key': process.env.BREVO_API_KEY!,
                'Content-Type': 'application/json',
                'accept': 'application/json',
            },
            body: JSON.stringify({
                sender: { name: 'One Affinity', email: 'hada.azka0@gmail.com' },
                to: [{ email }],
                subject: 'One Affinity — Your verification code',
                htmlContent: html,
            }),
        });
        if (!res.ok) {
            return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
        }
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
    }
}
